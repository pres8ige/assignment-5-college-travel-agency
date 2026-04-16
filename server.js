require("dotenv").config();

const express = require("express");
const path = require("path");
const fs = require("fs/promises");
const mongoose = require("mongoose");
const Booking = require("./models/Booking");

const app = express();
const PORT = process.env.PORT || 5050;

const dataDir = path.join(__dirname, "data");
const packagesPath = path.join(dataDir, "packages.json");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

async function readJson(filePath) {
  const raw = await fs.readFile(filePath, "utf-8");
  return JSON.parse(raw);
}

function buildHighlights(packages) {
  const totalSeats = packages.reduce((sum, item) => sum + item.seatsAvailable, 0);
  const averagePrice = Math.round(
    packages.reduce((sum, item) => sum + item.pricePerStudent, 0) / packages.length
  );

  return {
    destinations: packages.length,
    totalSeats,
    averagePrice
  };
}

app.get("/", async (req, res, next) => {
  try {
    const travelPackages = await readJson(packagesPath);
    const featuredPackages = travelPackages.filter((item) => item.featured);

    res.render("index", {
      pageTitle: "Campus Trails Travel Agency",
      travelPackages,
      featuredPackages,
      highlights: buildHighlights(travelPackages)
    });
  } catch (error) {
    next(error);
  }
});

app.get("/packages", async (req, res, next) => {
  try {
    const travelPackages = await readJson(packagesPath);
    const category = (req.query.category || "").trim().toLowerCase();

    const filteredPackages = category
      ? travelPackages.filter((item) => item.category.toLowerCase() === category)
      : travelPackages;

    res.render("packages", {
      pageTitle: "Travel Packages",
      travelPackages: filteredPackages,
      selectedCategory: category
    });
  } catch (error) {
    next(error);
  }
});

app.get("/packages/:slug", async (req, res, next) => {
  try {
    const travelPackages = await readJson(packagesPath);
    const selectedPackage = travelPackages.find((item) => item.slug === req.params.slug);

    if (!selectedPackage) {
      return res.status(404).render("404", { pageTitle: "Package Not Found" });
    }

    res.render("package-detail", {
      pageTitle: selectedPackage.title,
      selectedPackage
    });
  } catch (error) {
    next(error);
  }
});

app.get("/book", async (req, res, next) => {
  try {
    const travelPackages = await readJson(packagesPath);
    const selectedSlug = req.query.package || "";
    const selectedPackage = travelPackages.find((item) => item.slug === selectedSlug);

    res.render("book", {
      pageTitle: "Book a College Trip",
      travelPackages,
      selectedPackage,
      formData: {},
      successMessage: null,
      errorMessage: null
    });
  } catch (error) {
    next(error);
  }
});

app.post("/book", async (req, res, next) => {
  try {
    const travelPackages = await readJson(packagesPath);
    const selectedPackage = travelPackages.find((item) => item.slug === req.body.packageSlug);

    const formData = {
      coordinatorName: (req.body.coordinatorName || "").trim(),
      email: (req.body.email || "").trim(),
      phone: (req.body.phone || "").trim(),
      collegeName: (req.body.collegeName || "").trim(),
      students: Number(req.body.students || 0),
      travelDate: (req.body.travelDate || "").trim(),
      packageSlug: (req.body.packageSlug || "").trim(),
      notes: (req.body.notes || "").trim()
    };

    if (
      !formData.coordinatorName ||
      !formData.email ||
      !formData.phone ||
      !formData.collegeName ||
      !formData.travelDate ||
      !selectedPackage ||
      formData.students < 10
    ) {
      return res.status(400).render("book", {
        pageTitle: "Book a College Trip",
        travelPackages,
        selectedPackage,
        formData,
        successMessage: null,
        errorMessage: "Please fill all required fields. Group size must be at least 10 students."
      });
    }

    const bookingRecord = await Booking.create({
      bookingId: `BK-${Date.now()}`,
      packageId: selectedPackage.id,
      packageTitle: selectedPackage.title,
      ...formData,
      estimatedCost: formData.students * selectedPackage.pricePerStudent,
      status: "Pending Review"
    });

    res.render("book", {
      pageTitle: "Book a College Trip",
      travelPackages,
      selectedPackage,
      formData: {},
      successMessage: `Request submitted successfully for ${selectedPackage.title}. Reference ID: ${bookingRecord.bookingId}`,
      errorMessage: null
    });
  } catch (error) {
    next(error);
  }
});

app.get("/admin/bookings", async (req, res, next) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 }).lean();
    res.render("bookings", {
      pageTitle: "Stored Booking Requests",
      bookings
    });
  } catch (error) {
    next(error);
  }
});

app.use((req, res) => {
  res.status(404).render("404", { pageTitle: "Page Not Found" });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).render("error", {
    pageTitle: "Server Error",
    errorMessage: "Something went wrong while loading the travel agency website."
  });
});

async function startServer() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing. Add it to your .env file.");
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");

    app.listen(PORT, () => {
      console.log(`College travel agency running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
