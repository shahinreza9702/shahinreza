
import type { Request, Response, NextFunction } from "express";

import ApiError from "../utils/ApiError.js";

interface ImgBBResponse {
  success?: boolean;
  data?: {
    url?: string;
    display_url?: string;
  };
  error?: {
    message?: string;
  };
}

export const uploadImage = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const file = req.file;

    if (!file) {
      throw new ApiError(400, "Please select an image.");
    }

    const apiKey = process.env.IMGBB_API_KEY;

    if (!apiKey) {
      throw new ApiError(
        500,
        "Image upload is not configured on the server.",
      );
    }

    const formData = new FormData();

    const imageBlob = new Blob(
      [new Uint8Array(file.buffer)],
      { type: file.mimetype },
    );

    formData.append("image", imageBlob, file.originalname);

    const uploadUrl = new URL(
      "https://api.imgbb.com/1/upload",
    );

    uploadUrl.searchParams.set("key", apiKey);

    const response = await fetch(uploadUrl, {
      method: "POST",
      body: formData,
    });

    const result = await response
      .json()
      .catch(() => null) as ImgBBResponse | null;

    if (
      !response.ok ||
      result?.success !== true ||
      !result.data?.url
    ) {
      throw new ApiError(
        502,
        result?.error?.message ||
          "Image hosting service could not upload the image.",
      );
    }

    res.status(200).json({
      success: true,
      message: "Image uploaded successfully.",
      data: {
        url: result.data.url,
        displayUrl:
          result.data.display_url || result.data.url,
      },
    });
  } catch (error) {
    if (error instanceof ApiError) {
      next(error);
      return;
    }

    console.error("Image upload failed:", error);

    next(
      new ApiError(
        502,
        "Image upload failed. Please try again.",
      ),
    );
  }
};
