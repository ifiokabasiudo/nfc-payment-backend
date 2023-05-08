"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const express_validator_1 = require("express-validator");
const user_constant_1 = require("../constant/validator/user.constant");
const validate = (method) => {
    let error = [];
    switch (method) {
        case user_constant_1.constants.RESETEMAIL: {
            error = [(0, express_validator_1.body)("email", "Email Address is Required").isEmail()];
            break;
        }
        case user_constant_1.constants.REGISTER_USER: {
            error = [
                (0, express_validator_1.body)("email", "Invalid Email").isEmail(),
                (0, express_validator_1.body)("password")
                    .isLength({ min: 8 })
                    .withMessage("Password length must be greater than 8 characters")
                    .custom((value, { req }) => {
                    if (value == req.body.securityPassword) {
                        throw new Error("Login and Security Pass code should be different");
                    }
                    else if (!value.match("^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])")) {
                        throw new Error("Password length should be 8-10 characters(Must contain alphabets, numbers and special character)");
                    }
                    else {
                        return value;
                    }
                }),
                (0, express_validator_1.body)("username", "Username is required")
                    .not()
                    .isEmpty()
                    .custom((value) => {
                    if (value.indexOf(" ") >= 0) {
                        throw new Error("Username cannot have spaces");
                    }
                    else {
                        return value;
                    }
                }),
                (0, express_validator_1.body)("securityPassword", "Security Password is required")
                    .not()
                    .isEmpty(),
            ];
            break;
        }
        case user_constant_1.constants.LOGIN: {
            error = [
                (0, express_validator_1.body)("email", "Invalid Email").isEmail(),
                (0, express_validator_1.body)("password", "Password is required")
                    .isLength({ min: 6 })
                    .withMessage("Password length must be greater than 6 characters"),
            ];
            break;
        }
        case user_constant_1.constants.VERIFY_USER: {
            error = [
                (0, express_validator_1.body)("email", "Invalid Email").isEmail(),
                (0, express_validator_1.body)("verificationCode", "Verification Code is required")
                    .not()
                    .isEmpty(),
            ];
            break;
        }
        case user_constant_1.constants.CHECKUSERNAME: {
            error = [
                (0, express_validator_1.query)("username", "Username is required")
                    .not()
                    .isEmpty()
                    //.isLength({ min: 6 })
                    //.withMessage("Password length must be greater than 6 characters")
                    .custom((value) => {
                    if (value.indexOf(" ") >= 0) {
                        throw new Error("Username cannot have spaces");
                    }
                    else {
                        return value;
                    }
                }),
            ];
            break;
        }
        case user_constant_1.constants.SEND_CHANGE_EMAIL: {
            error = [(0, express_validator_1.body)("newEmail", "Invalid Email").isEmail()];
            break;
        }
        case user_constant_1.constants.VERIFY_CHANGE_EMAIL: {
            error = [(0, express_validator_1.body)("newEmail", "Invalid Email").isEmail()];
            break;
        }
        case user_constant_1.constants.RESETCHANGEPASSWORD: {
            error = [
                (0, express_validator_1.body)("resetPasswordToken", "Token is required").not().isEmpty(),
                (0, express_validator_1.body)("newPassword").custom((value, { req }) => {
                    if (value !== req.body.confirmPassword) {
                        throw new Error("Password and Confirm Password does not match");
                    }
                    else {
                        return value;
                    }
                }),
            ];
            break;
        }
        case user_constant_1.constants.VERIFY_CHANGE_PASSWORD: {
            error = [
                (0, express_validator_1.body)("currentPassword", "Current Password is required").not().isEmpty(),
                (0, express_validator_1.body)("newPassword")
                    .isLength({ min: 8 })
                    .withMessage("Password length must be greater than 8 characters")
                    .custom((value, { req }) => {
                    if (value !== req.body.confirmPassword) {
                        throw new Error("Password and Confirm Password does not match");
                    }
                    else if (!value.match("^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])")) {
                        throw new Error("Password length should be 8-10 characters(Must contain alphabets, numbers and special character)");
                    }
                    else if (value === req.body.currentPassword) {
                        throw new Error("New password and old password should not be the same");
                    }
                    else {
                        return value;
                    }
                }),
            ];
            break;
        }
    }
    return error;
};
exports.validate = validate;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoidXNlci52YWxpZGF0b3IuanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJ2YWxpZGF0b3IvdXNlci52YWxpZGF0b3IudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEseURBQWdEO0FBQ2hELHVFQUE2RTtBQUV0RSxNQUFNLFFBQVEsR0FBRyxDQUFDLE1BQWMsRUFBRSxFQUFFO0lBQ3pDLElBQUksS0FBSyxHQUFHLEVBQUUsQ0FBQztJQUVmLFFBQVEsTUFBTSxFQUFFO1FBQ2QsS0FBSyx5QkFBUyxDQUFDLFVBQVUsQ0FBQyxDQUFDO1lBQ3pCLEtBQUssR0FBRyxDQUFDLElBQUEsd0JBQUksRUFBQyxPQUFPLEVBQUUsMkJBQTJCLENBQUMsQ0FBQyxPQUFPLEVBQUUsQ0FBQyxDQUFDO1lBQy9ELE1BQU07U0FDUDtRQUNELEtBQUsseUJBQVMsQ0FBQyxhQUFhLENBQUMsQ0FBQztZQUM1QixLQUFLLEdBQUc7Z0JBQ04sSUFBQSx3QkFBSSxFQUFDLE9BQU8sRUFBRSxlQUFlLENBQUMsQ0FBQyxPQUFPLEVBQUU7Z0JBQ3hDLElBQUEsd0JBQUksRUFBQyxVQUFVLENBQUM7cUJBQ2IsUUFBUSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsRUFBRSxDQUFDO3FCQUNwQixXQUFXLENBQUMsbURBQW1ELENBQUM7cUJBQ2hFLE1BQU0sQ0FBQyxDQUFDLEtBQUssRUFBRSxFQUFFLEdBQUcsRUFBRSxFQUFFLEVBQUU7b0JBQ3pCLElBQUksS0FBSyxJQUFJLEdBQUcsQ0FBQyxJQUFJLENBQUMsZ0JBQWdCLEVBQUU7d0JBQ3RDLE1BQU0sSUFBSSxLQUFLLENBQ2Isa0RBQWtELENBQ25ELENBQUM7cUJBQ0g7eUJBQU0sSUFDTCxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsb0RBQW9ELENBQUMsRUFDbEU7d0JBQ0EsTUFBTSxJQUFJLEtBQUssQ0FDYixrR0FBa0csQ0FDbkcsQ0FBQztxQkFDSDt5QkFBTTt3QkFDTCxPQUFPLEtBQUssQ0FBQztxQkFDZDtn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