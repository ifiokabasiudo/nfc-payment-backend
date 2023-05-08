"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.upload = void 0;
const multer_1 = __importDefault(require("multer"));
const path_1 = require("path");
const fs_1 = __importDefault(require("fs"));
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        if (!file) {
            cb(new Error("Upload file error"), null);
        }
        else {
            if (file.size / (1024 * 1024) > 5) {
                const data = {
                    error: true,
                    message: "File size exceed maximum limit"
                };
                cb(new Error("File size exceed maximum limit"), null);
            }
            const path = `src/public/uploads`;
            fs_1.default.mkdirSync(path, { recursive: true });
            cb(null, (0, path_1.resolve)(process.cwd(), path));
        }
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    },
});
const fileFilter = (req, file, cb) => {
    if (file.mimetype !== "image/webp" &&
        file.mimetype !== "image/jpeg" &&
        file.mimetype !== "image/gif" &&
        file.mimetype !== "image/png" &&
        file.mimetype !== "image/jpg" &&
        file.mimetype !== "video/mp4" &&
        file.mimetype !== "audio/mp3" &&
        file.mimetype !== "application/pdf" &&
        file.mimetype !== "audio/mpeg") {
        cb(null, true);
    }
    else {
        // cb(
        //   new Error("Image uploaded is not of type webp, gif, png, mp3, mp4"),
        //   false
        // );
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
exports.upload = (0, multer_1.default)(obj);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibXVsdGVyLmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsic2VydmljZS9tdWx0ZXIvbXVsdGVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7OztBQUNBLG9EQUErQztBQUMvQywrQkFBK0I7QUFDL0IsNENBQW9CO0FBTXBCLE1BQU0sT0FBTyxHQUFrQixnQkFBTSxDQUFDLFdBQVcsQ0FBQztJQUNoRCxXQUFXLEVBQUUsQ0FBQyxHQUFZLEVBQUUsSUFBeUIsRUFBRSxFQUFFLEVBQVEsRUFBRTtRQUNqRSxJQUFJLENBQUMsSUFBSSxFQUFFO1lBQ1QsRUFBRSxDQUFDLElBQUksS0FBSyxDQUFDLG1CQUFtQixDQUFDLEVBQUUsSUFBSSxDQUFDLENBQUM7U0FDMUM7YUFBTTtZQUNMLElBQUksSUFBSSxDQUFDLElBQUksR0FBRyxDQUFDLElBQUksR0FBRyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUU7Z0JBQ2pDLE1BQU0sSUFBSSxHQUFHO29CQUNYLEtBQUssRUFBRSxJQUFJO29CQUNYLE9BQU8sRUFBRSxnQ0FBZ0M7aUJBQzFDLENBQUM7Z0JBQ0YsRUFBRSxDQUFDLElBQUksS0FBSyxDQUFDLGdDQUFnQyxDQUFDLEVBQUUsSUFBSSxDQUFDLENBQUM7YUFDdkQ7WUFDRCxNQUFNLElBQUksR0FBRyxvQkFBb0IsQ0FBQztZQUNsQyxZQUFFLENBQUMsU0FBUyxDQUFDLElBQUksRUFBRSxFQUFFLFNBQVMsRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDO1lBQ3hDLEVBQUUsQ0FBQyxJQUFJLEVBQUUsSUFBQSxjQUFPLEVBQUMsT0FBTyxDQUFDLEdBQUcsRUFBRSxFQUFFLElBQUksQ0FBQyxDQUFDLENBQUM7U0FDeEM7SUFDSCxDQUFDO0lBRUQsUUFBUSxFQUFFLENBQUMsR0FBWSxFQUFFLElBQXlCLEVBQUUsRUFBRSxFQUFRLEVBQUU7UUFDOUQsRUFBRSxDQUFDLElBQUksRUFBRSxHQUFHLElBQUksQ0FBQyxHQUFHLEVBQUUsSUFBSSxJQUFJLENBQUMsWUFBWSxFQUFFLENBQUMsQ0FBQztJQUNqRCxDQUFDO0NBQ0YsQ0FBQyxDQUFDO0FBRUgsTUFBTSxVQUFVLEdBQUcsQ0FDakIsR0FBWSxFQUNaLElBQXlCLEVBQ3pCLEVBQXdDLEVBQ2xDLEVBQUU7SUFDUixJQUNNLElBQUksQ0FBQyxRQUFRLEtBQUssWUFBWTtRQUM5QixJQUFJLENBQUMsUUFBUSxLQUFLLFlBQVk7UUFDOUIsSUFBSSxDQUFDLFFBQVEsS0FBSyxXQUFXO1FBQzdCLElBQUksQ0FBQyxRQUFRLEtBQUssV0FBVztRQUM3QixJQUFJLENBQUMsUUFBUSxLQUFLLFdBQVc7UUFDN0IsSUFBSSxDQUFDLFFBQVEsS0FBSyxXQUFXO1FBQzdCLElBQUksQ0FBQyxRQUFRLEtBQUssV0FBVztRQUM3QixJQUFJLENBQUMsUUFBUSxLQUFLLGlCQUFpQjtRQUNuQyxJQUFJLENBQUMsUUFBUSxLQUFLLFlBQVksRUFDbEM7UUFDQSxFQUFFLENBQUMsSUFBSSxFQUFFLElBQUksQ0FBQyxDQUFDO0tBQ2hCO1NBQU07UUFDTCxNQUFNO1FBQ04seUVBQXlFO1FBQ3pFLFVBQVU7UUFDVixLQUFLO1FBQ0wsRUFBRSxDQUFDLElBQUksRUFBRSxJQUFJLENBQUMsQ0FBQztLQUNoQjtBQUNILENBQUMsQ0FBQztBQUNGLElBQUksR0FBRyxHQUFHO0lBQ1IsT0FBTyxFQUFFLE9BQU87SUFDaEIsTUFBTSxFQUFFO1FBQ04sUUFBUSxFQUFFLEdBQUcsR0FBRyxJQUFJLEdBQUcsSUFBSTtLQUM1QjtJQUNELFVBQVUsRUFBRSxVQUFVO0NBQ3ZCLENBQUM7QUFFVyxRQUFBLE1BQU0sR0FBRyxJQUFBLGdCQUFNLEVBQUMsR0FBRyxDQUFDLENBQUMifQ==