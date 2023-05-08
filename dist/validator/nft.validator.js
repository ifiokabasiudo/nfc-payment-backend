"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const express_validator_1 = require("express-validator");
const nft_constant_1 = require("../constant/validator/nft.constant");
const validate = (method) => {
    let error = [];
    switch (method) {
        case nft_constant_1.constants.BROWSE3: {
            error = [
                (0, express_validator_1.query)("formOfSale", "Form Of Sale is required")
                    .not()
                    .isEmpty()
                    .custom((value) => {
                    if (!["AUCTION", "NOT_FOR_SALE", "FIXEDPRICE", "ALL"].includes(value)) {
                        throw new Error("In Valid Form Of Sale");
                    }
                    else {
                        return value;
                    }
                }),
                (0, express_validator_1.query)("sortBy", "Sort By is required")
                    .not()
                    .isEmpty()
                    .custom((value) => {
                    if (!["DATE", "POPULARITY", "PRICE"].includes(value)) {
                        throw new Error("In Valid Sort by Enum");
                    }
                    else {
                        return value;
                    }
                }),
                (0, express_validator_1.query)("orderBy", "Order By is required")
                    .not()
                    .isEmpty()
                    .custom((value) => {
                    if (value != 0 && value != 1) {
                        throw new Error("Order By can ether be zero or one");
                    }
                    else {
                        return value;
                    }
                })
            ];
            break;
        }
        case nft_constant_1.constants.BROWSE2: {
            error = [
                (0, express_validator_1.query)("sortBy", "Sort By is required")
                    .not()
                    .isEmpty()
                    .custom((value) => {
                    if (!["DATE", "POPULARITY", "PRICE"].includes(value)) {
                        throw new Error("In Valid Sort by Enum");
                    }
                    else {
                        return value;
                    }
                }),
                (0, express_validator_1.query)("orderBy", "Order By is required")
                    .not()
                    .isEmpty()
                    .custom((value) => {
                    if (value != 0 && value != 1) {
                        throw new Error("Order By can ether be zero or one");
                    }
                    else {
                        return value;
                    }
                })
            ];
            break;
        }
        case nft_constant_1.constants.BROWSE1: {
            error = [
                (0, express_validator_1.query)("formOfSale", "Form Of Sale is required")
                    .not()
                    .isEmpty()
                    .custom((value) => {
                    if (!["AUCTION", "NOT_FOR_SALE", "FIXEDPRICE", "ALL"].includes(value)) {
                        throw new Error("In Valid Form Of Sale");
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibmZ0LnZhbGlkYXRvci5qcyIsInNvdXJjZVJvb3QiOiIuL3NyYy8iLCJzb3VyY2VzIjpbInZhbGlkYXRvci9uZnQudmFsaWRhdG9yLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLHlEQUEwQztBQUMxQyxxRUFBNEU7QUFFckUsTUFBTSxRQUFRLEdBQUcsQ0FBQyxNQUFjLEVBQUUsRUFBRTtJQUN6QyxJQUFJLEtBQUssR0FBRyxFQUFFLENBQUM7SUFDZixRQUFRLE1BQU0sRUFBRTtRQUNkLEtBQUssd0JBQVMsQ0FBQyxPQUFPLENBQUMsQ0FBQztZQUN0QixLQUFLLEdBQUc7Z0JBQ04sSUFBQSx5QkFBSyxFQUFDLFlBQVksRUFBRSwwQkFBMEIsQ0FBQztxQkFDNUMsR0FBRyxFQUFFO3FCQUNMLE9BQU8sRUFBRTtxQkFDVCxNQUFNLENBQUMsQ0FBQyxLQUFLLEVBQUUsRUFBRTtvQkFDaEIsSUFBSSxDQUFDLENBQUMsU0FBUyxFQUFFLGNBQWMsRUFBRSxZQUFZLEVBQUUsS0FBSyxDQUFDLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxFQUFFO3dCQUNyRSxNQUFNLElBQUksS0FBSyxDQUFDLHVCQUF1QixDQUFDLENBQUM7cUJBQzFDO3lCQUFNO3dCQUNMLE9BQU8sS0FBSyxDQUFDO3FCQUNkO2dCQUNILENBQUMsQ0FBQztnQkFDSixJQUFBLHlCQUFLLEVBQUMsUUFBUSxFQUFFLHFCQUFxQixDQUFDO3FCQUNuQyxHQUFHLEVBQUU7cUJBQ0wsT0FBTyxFQUFFO3FCQUNULE1BQU0sQ0FBQyxDQUFDLEtBQUssRUFBRSxFQUFFO29CQUNoQixJQUFJLENBQUMsQ0FBQyxNQUFNLEVBQUUsWUFBWSxFQUFFLE9BQU8sQ0FBQyxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsRUFBRTt3QkFDcEQsTUFBTSxJQUFJLEtBQUssQ0FBQyx1QkFBdUIsQ0FBQyxDQUFDO3FCQUMxQzt5QkFBTTt3QkFDTCxPQUFPLEtBQUssQ0FBQztxQkFDZDtnQkFDSCxDQUFDLENBQUM7Z0JBQ0osSUFBQSx5QkFBSyxFQUFDLFNBQVMsRUFBRSxzQkFBc0IsQ0FBQztxQkFDckMsR0FBRyxFQUFFO3FCQUNMLE9BQU8sRUFBRTtxQkFDVCxNQUFNLENBQUMsQ0FBQyxLQUFLLEVBQUUsRUFBRTtvQkFFaEIsSUFBSSxLQUFLLElBQUksQ0FBQyxJQUFJLEtBQUssSUFBSSxDQUFDLEVBQUU7d0JBQzVCLE1BQU0sSUFBSSxLQUFLLENBQUMsbUNBQW1DLENBQUMsQ0FBQztxQkFDdEQ7eUJBQU07d0JBQ0wsT0FBTyxLQUFLLENBQUM7cUJBQ2Q7Z0JBQ0gsQ0FBQyxDQUFDO2FBQ0wsQ0FBQztZQUNGLE1BQU07U0FDUDtRQUNELEtBQUssd0JBQVMsQ0FBQyxPQUFPLENBQUMsQ0FBQztZQUN0QixLQUFLLEdBQUc7Z0JBQ04sSUFBQSx5QkFBSyxFQUFDLFFBQVEsRUFBRSxxQkFBcUIsQ0FBQztxQkFDbkMsR0FBRyxFQUFFO3FCQUNMLE9BQU8sRUFBRTtxQkFDVCxNQUFNLENBQUMsQ0FBQyxLQUFLLEVBQUUsRUFBRTtvQkFDaEIsSUFBSSxDQUFDLENBQUMsTUFBTSxFQUFFLFlBQVksRUFBRSxPQUFPLENBQUMsQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLEVBQUU7d0JBQ3BELE1BQU0sSUFBSSxLQUFLLENBQUMsdUJBQXVCLENBQUMsQ0FBQztxQkFDMUM7eUJBQU07d0JBQ0wsT0FBTyxLQUFLLENBQUM7cUJBQ2Q7Z0JBQ0gsQ0FBQyxDQUFDO2dCQUNKLElBQUEseUJBQUssRUFBQyxTQUFTLEVBQUUsc0JBQXNCLENBQUM7cUJBQ3JDLEdBQUcsRUFBRTtxQkFDTCxPQUFPLEVBQUU7cUJBQ1QsTUFBTSxDQUFDLENBQUMsS0FBSyxFQUFFLEVBQUU7b0JBQ2hCLElBQUksS0FBSyxJQUFJLENBQUMsSUFBSSxLQUFLLElBQUksQ0FBQyxFQUFFO3dCQUM1QixNQUFNLElBQUksS0FBSyxDQUFDLG1DQUFtQyxDQUFDLENBQUM7cUJBQ3REO3lCQUFNO3dCQUNMLE9BQU8sS0FBSyxDQUFDO3FCQUNkO2dCQUNILENBQUMsQ0FBQzthQUFDLENBQUE7WUFDUCxNQUFNO1NBQ1A7UUFDRCxLQUFLLHdCQUFTLENBQUMsT0FBTyxDQUFDLENBQUM7WUFDdEIsS0FBSyxHQUFHO2dCQUNOLElBQUEseUJBQUssRUFBQyxZQUFZLEVBQUUsMEJBQTBCLENBQUM7cUJBQzVDLEdBQUcsRUFBRTtxQkFDTCxPQUFPLEVBQUU7cUJBQ1QsTUFBTSxDQUFDLENBQUMsS0FBSyxFQUFFLEVBQUU7b0JBQ2hCLElBQUksQ0FBQyxDQUFDLFNBQVMsRUFBRSxjQUFjLEVBQUUsWUFBWSxFQUFFLEtBQUssQ0FBQyxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsRUFBRTt3QkFDckUsTUFBTSxJQUFJLEtBQUssQ0FBQyx1QkFBdUIsQ0FBQyxDQUFDO3FCQUMxQzt5QkFBTTt3QkFDTCxPQUFPLEtBQUssQ0FBQztxQkFDZDtnQkFDSCxDQUFDLENBQUM7YUFDTCxDQUFBO1lBRUQsTUFBTTtTQUNQO0tBQ0Y7SUFDRCxPQUFPLEtBQUssQ0FBQztBQUNmLENBQUMsQ0FBQztBQWpGVyxRQUFBLFFBQVEsWUFpRm5CIn0=