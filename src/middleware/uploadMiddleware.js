const path = require("path");
const multer = require("multer");

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, path.join(__dirname, "..", "public", "uploads"));
  },
  filename(req, file, cb) {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const safeName = file.originalname.replace(/\s+/g, "-").toLowerCase();
    cb(null, `${uniqueSuffix}-${safeName}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/jpg"
  ];

  if (!allowedTypes.includes(file.mimetype)) {
    return cb(new Error("Only PDF, PNG, and JPG documents are allowed."));
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

const uploadDocuments = (req, res, next) => {
  upload.array("documents", 3)(req, res, (error) => {
    if (!error) {
      return next();
    }

    req.flash("error", error.message || "Document upload failed.");
    return res.redirect(`/schemes/${req.params.schemeId}/apply`);
  });
};

module.exports = {
  upload,
  uploadDocuments
};
