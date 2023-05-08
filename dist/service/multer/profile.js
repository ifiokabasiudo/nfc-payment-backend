"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.upload = void 0;
const multer_1 = __importDefault(require("multer"));
const path_1 = require("path");
const fs_1 = __importDefault(require("fs"));
const uuid_1 = require("uuid");
const MIME_TYPES = {
    "image/jpg": "jpg",
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
};
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => __awaiter(void 0, void 0, void 0, function* () {
        if (file.size / (1024 * 1024) > 5) {
            const data = {
                error: true,
                message: "File size exceed maximum limit"
            };
            cb(new Error("File size exceed maximum limit"), null);
        }
        const path = '/tmp';
        fs_1.default.mkdirSync(path, { recursive: true });
        cb(null, (0, path_1.resolve)(process.cwd(), path));
    }),
    filename: (req, file, cb) => {
        const extension = MIME_TYPES[file.mimetype];
        cb(null, `${(0, uuid_1.v4)()}.${extension}`);
    },
});
const fileFilter = (req, file, cb) => {
    if (file.mimetype === "image/webp" ||
        file.mimetype === "image/jpeg" ||
        file.mimetype === "image/png") {
        cb(null, true);
    }
    else {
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicHJvZmlsZS5qcyIsInNvdXJjZVJvb3QiOiIuL3NyYy8iLCJzb3VyY2VzIjpbInNlcnZpY2UvbXVsdGVyL3Byb2ZpbGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7O0FBQ0Esb0RBQStDO0FBQy9DLCtCQUFvQztBQUNwQyw0Q0FBcUI7QUFDckIsK0JBQW9DO0FBU3BDLE1BQU0sVUFBVSxHQUFHO0lBQ2pCLFdBQVcsRUFBRSxLQUFLO0lBQ2xCLFlBQVksRUFBRSxLQUFLO0lBQ25CLFdBQVcsRUFBRSxLQUFLO0lBQ2xCLFlBQVksRUFBRSxNQUFNO0NBQ3JCLENBQUM7QUFDRixNQUFNLE9BQU8sR0FBa0IsZ0JBQU0sQ0FBQyxXQUFXLENBQUM7SUFDaEQsV0FBVyxFQUFFLENBQU8sR0FBWSxFQUFFLElBQXlCLEVBQUUsRUFBRSxFQUFpQixFQUFFO1FBQ2hGLElBQUksSUFBSSxDQUFDLElBQUksR0FBRyxDQUFDLElBQUksR0FBRyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUU7WUFDakMsTUFBTSxJQUFJLEdBQUc7Z0JBQ1gsS0FBSyxFQUFFLElBQUk7Z0JBQ1gsT0FBTyxFQUFFLGdDQUFnQzthQUMxQyxDQUFDO1lBQ0YsRUFBRSxDQUFDLElBQUksS0FBSyxDQUFDLGdDQUFnQyxDQUFDLEVBQUUsSUFBSSxDQUFDLENBQUM7U0FDdkQ7UUFDRCxNQUFNLElBQUksR0FBRyxNQUFNLENBQUM7UUFDcEIsWUFBRSxDQUFDLFNBQVMsQ0FBQyxJQUFJLEVBQUUsRUFBRSxTQUFTLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQztRQUN4QyxFQUFFLENBQUMsSUFBSSxFQUFFLElBQUEsY0FBTyxFQUFDLE9BQU8sQ0FBQyxHQUFHLEVBQUUsRUFBRSxJQUFJLENBQUMsQ0FBQyxDQUFDO0lBQ3pDLENBQUMsQ0FBQTtJQUVELFFBQVEsRUFBRSxDQUFDLEdBQVksRUFBRSxJQUF5QixFQUFFLEVBQUUsRUFBUSxFQUFFO1FBQzlELE1BQU0sU0FBUyxHQUFHLFVBQVUsQ0FBQyxJQUFJLENBQUMsUUFBUSxDQUFDLENBQUM7UUFDNUMsRUFBRSxDQUFDLElBQUksRUFBRSxHQUFHLElBQUEsU0FBTSxHQUFFLElBQUksU0FBUyxFQUFFLENBQUMsQ0FBQztJQUN2QyxDQUFDO0NBQ0YsQ0FBQyxDQUFDO0FBRUgsTUFBTSxVQUFVLEdBQUcsQ0FDakIsR0FBWSxFQUNaLElBQXlCLEVBQ3pCLEVBQXdDLEVBQ2xDLEVBQUU7SUFFUixJQUNFLElBQUksQ0FBQyxRQUFRLEtBQUssWUFBWTtRQUM5QixJQUFJLENBQUMsUUFBUSxLQUFLLFlBQVk7UUFDOUIsSUFBSSxDQUFDLFFBQVEsS0FBSyxXQUFXLEVBQzdCO1FBQ0EsRUFBRSxDQUFDLElBQUksRUFBRSxJQUFJLENBQUMsQ0FBQztLQUNoQjtTQUFNO1FBQ0wsRUFBRSxDQUFDLElBQUksRUFBRSxJQUFJLENBQUMsQ0FBQztLQUNoQjtBQUNILENBQUMsQ0FBQztBQUNGLElBQUksR0FBRyxHQUFHO0lBQ1IsT0FBTyxFQUFFLE9BQU87SUFDaEIsTUFBTSxFQUFFO1FBQ04sUUFBUSxFQUFFLEdBQUcsR0FBRyxJQUFJLEdBQUcsSUFBSTtLQUM1QjtJQUNELFVBQVUsRUFBRSxVQUFVO0NBQ3ZCLENBQUM7QUFFVyxRQUFBLE1BQU0sR0FBRyxJQUFBLGdCQUFNLEVBQUMsR0FBRyxDQUFDLENBQUMifQ==