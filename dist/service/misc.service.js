"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveContactUsDetails = void 0;
const contactUsDetails_1 = __importDefault(require("../model/contactUsDetails"));
const saveContactUsDetails = (details) => {
    return new Promise((resolve, reject) => {
        try {
            const contactUsCreate = new contactUsDetails_1.default(details);
            const addedContact = Promise.resolve(contactUsCreate.save());
            resolve(addedContact);
        }
        catch (err) {
            console.log(err);
            reject(err);
        }
    });
};
exports.saveContactUsDetails = saveContactUsDetails;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibWlzYy5zZXJ2aWNlLmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsic2VydmljZS9taXNjLnNlcnZpY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7O0FBQUEsaUZBQXVEO0FBU2hELE1BQU0sb0JBQW9CLEdBQUcsQ0FBQyxPQUF5QixFQUFFLEVBQUU7SUFDaEUsT0FBTyxJQUFJLE9BQU8sQ0FBQyxDQUFDLE9BQU8sRUFBRSxNQUFNLEVBQUUsRUFBRTtRQUNyQyxJQUFJO1lBQ0YsTUFBTSxlQUFlLEdBQUcsSUFBSSwwQkFBYyxDQUFDLE9BQU8sQ0FBQyxDQUFDO1lBQ3BELE1BQU0sWUFBWSxHQUFHLE9BQU8sQ0FBQyxPQUFPLENBQUMsZUFBZSxDQUFDLElBQUksRUFBRSxDQUFDLENBQUM7WUFDN0QsT0FBTyxDQUFDLFlBQVksQ0FBQyxDQUFDO1NBQ3ZCO1FBQUMsT0FBTyxHQUFHLEVBQUU7WUFDWixPQUFPLENBQUMsR0FBRyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1lBQ2pCLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQztTQUNiO0lBQ0gsQ0FBQyxDQUFDLENBQUM7QUFDTCxDQUFDLENBQUM7QUFYVyxRQUFBLG9CQUFvQix3QkFXL0IifQ==