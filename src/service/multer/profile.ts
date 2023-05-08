import { Request } from "express";
import multer, { StorageEngine } from "multer";
import path,{ resolve } from "path";
import fs  from 'fs';
import { v4 as uuidv4 } from "uuid";
// const errors = validationResult(req);
//   try {
//     if (!errors.isEmpty()) {
//       return badRequestError(res, errors.array()[0].msg);
//     }
export interface MulterRequest extends Request {
  file: any;
}
const MIME_TYPES = {
  "image/jpg": "jpg",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const storage: StorageEngine = multer.diskStorage({
  destination: async (req: Request, file: Express.Multer.File, cb): Promise<void> => {
    if (file.size / (1024 * 1024) > 5) {
      const data = {
        error: true,
        message: "File size exceed maximum limit"
      };
      cb(new Error("File size exceed maximum limit"), null);
    }
    const path = '/tmp';
    fs.mkdirSync(path, { recursive: true });
    cb(null, resolve(process.cwd(), path));
  },

  filename: (req: Request, file: Express.Multer.File, cb): void => {
    const extension = MIME_TYPES[file.mimetype];
    cb(null, `${uuidv4()}.${extension}`);
  },
});

const fileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: (arg0: Error, arg1: boolean) => void
): void => {
  
  if (
    file.mimetype === "image/webp" ||
    file.mimetype === "image/jpeg" ||
    file.mimetype === "image/png"
  ) {
    cb(null, true);
  } else {
    cb(null, true);
  }
};
let obj = {
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024,
  },
  fileFilter: fileFilter,
};

export const upload = multer(obj);
