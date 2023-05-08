"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const nodemailer_1 = __importDefault(require("nodemailer"));
const logger_1 = require("../config/logger");
const nodemailer_2 = require("../constant/nodemailer");
const USER = nodemailer_2.constants.USER;
const PASS = nodemailer_2.constants.PASS;
const transporter = nodemailer_1.default.createTransport({
    service: "Mailgun",
    //secure: false,
    auth: {
        user: USER,
        pass: PASS,
    },
});
transporter.verify((error, _success) => {
    if (error) {
        logger_1.logger.log(logger_1.level.error, error);
    }
    else {
        logger_1.logger.log(logger_1.level.info, "Server is ready to take our messages");
    }
});
exports.default = transporter;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoidHJhbnNwb3J0LmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsidXRpbHMvdHJhbnNwb3J0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7O0FBQUEsNERBQW9DO0FBRXBDLDZDQUFpRDtBQUNqRCx1REFBa0U7QUFFbEUsTUFBTSxJQUFJLEdBQUcsc0JBQVcsQ0FBQyxJQUFJLENBQUM7QUFDOUIsTUFBTSxJQUFJLEdBQUcsc0JBQVcsQ0FBQyxJQUFJLENBQUM7QUFFOUIsTUFBTSxXQUFXLEdBQVMsb0JBQVUsQ0FBQyxlQUFlLENBQUM7SUFDbkQsT0FBTyxFQUFFLFNBQVM7SUFDbEIsZ0JBQWdCO0lBQ2hCLElBQUksRUFBRTtRQUNKLElBQUksRUFBRSxJQUFJO1FBQ1YsSUFBSSxFQUFFLElBQUk7S0FDWDtDQUNGLENBQUMsQ0FBQztBQUVILFdBQVcsQ0FBQyxNQUFNLENBQUMsQ0FBQyxLQUFLLEVBQUUsUUFBUSxFQUFFLEVBQUU7SUFDckMsSUFBSSxLQUFLLEVBQUU7UUFDVCxlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxLQUFLLEVBQUUsS0FBSyxDQUFDLENBQUM7S0FDaEM7U0FBTTtRQUNMLGVBQU0sQ0FBQyxHQUFHLENBQUMsY0FBSyxDQUFDLElBQUksRUFBRSxzQ0FBc0MsQ0FBQyxDQUFDO0tBQ2hFO0FBQ0gsQ0FBQyxDQUFDLENBQUM7QUFFSCxrQkFBZSxXQUFXLENBQUMifQ==