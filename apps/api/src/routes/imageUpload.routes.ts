
import { Router, type RequestHandler } from "express";
import multer from "multer";

import authenticate from "../middlewares/authenticate.js";
import ApiError from "../utils/ApiError.js";
import { uploadImage } from "../controllers/imageUpload.controller.js";

const router = Router();

const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, callback) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      callback(
        new ApiError(
          400,
          "Only JPEG, PNG, WebP and GIF images are allowed.",
        ),
      );
      return;
    }

    callback(null, true);
  },
});

const parseImageUpload: RequestHandler = (req, res, next) => {
  upload.single("image")(req, res, (error: unknown) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        next(new ApiError(413, "Image size must not exceed 10 MB."));
        return;
      }

      next(new ApiError(400, "Invalid image upload."));
      return;
    }

    next(error);
  });
};

router.use(authenticate);

router.post("/image", parseImageUpload, uploadImage);

export default router;
