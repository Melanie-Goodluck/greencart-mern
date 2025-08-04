import multer from "multer";

const storage = multer.diskStorage({
  destination: "uploads/", // You may need to create this folder
  filename: (_, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

export const upload = multer({ storage });
