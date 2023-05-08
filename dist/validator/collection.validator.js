"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const express_validator_1 = require("express-validator");
const collection_constant_1 = require("../constant/validator/collection.constant");
const validate = (method) => {
    let error = [];
    switch (method) {
        case collection_constant_1.constants.CREATECOLLECTION: {
            error = [
                (0, express_validator_1.body)("title", "Title is required")
                    .not()
                    .isEmpty(),
                (0, express_validator_1.body)("image", "Image is required")
                    .not()
                    .isEmpty()
            ];
            break;
        }
        case collection_constant_1.constants.SORTPARAMS: {
            error = [
                error = [
                    (0, express_validator_1.query)("sortBy", "Sort By is required")
                        .not()
                        .isEmpty()
                        .custom((value) => {
                        if (!["DATE", "POPULARITY"].includes(value)) {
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
                ]
            ];
            break;
        }
    }
    return error;
};
exports.validate = validate;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY29sbGVjdGlvbi52YWxpZGF0b3IuanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJ2YWxpZGF0b3IvY29sbGVjdGlvbi52YWxpZGF0b3IudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEseURBQStDO0FBQy9DLG1GQUFtRjtBQUU1RSxNQUFNLFFBQVEsR0FBRyxDQUFDLE1BQWMsRUFBRSxFQUFFO0lBQ3pDLElBQUksS0FBSyxHQUFHLEVBQUUsQ0FBQztJQUVmLFFBQVEsTUFBTSxFQUFFO1FBQ2QsS0FBSywrQkFBUyxDQUFDLGdCQUFnQixDQUFDLENBQUM7WUFDL0IsS0FBSyxHQUFHO2dCQUNOLElBQUEsd0JBQUksRUFBQyxPQUFPLEVBQUUsbUJBQW1CLENBQUM7cUJBQy9CLEdBQUcsRUFBRTtxQkFDTCxPQUFPLEVBQUU7Z0JBRVosSUFBQSx3QkFBSSxFQUFDLE9BQU8sRUFBRSxtQkFBbUIsQ0FBQztxQkFDL0IsR0FBRyxFQUFFO3FCQUNMLE9BQU8sRUFBRTthQUViLENBQUM7WUFDRixNQUFNO1NBQ1A7UUFDRCxLQUFLLCtCQUFTLENBQUMsVUFBVSxDQUFDLENBQUM7WUFDekIsS0FBSyxHQUFHO2dCQUNOLEtBQUssR0FBRztvQkFDTixJQUFBLHlCQUFLLEVBQUMsUUFBUSxFQUFFLHFCQUFxQixDQUFDO3lCQUNuQyxHQUFHLEVBQUU7eUJBQ0wsT0FBTyxFQUFFO3lCQUNULE1BQU0sQ0FBQyxDQUFDLEtBQUssRUFBRSxFQUFFO3dCQUNoQixJQUFJLENBQUMsQ0FBQyxNQUFNLEVBQUUsWUFBWSxDQUFDLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxFQUFFOzRCQUMzQyxNQUFNLElBQUksS0FBSyxDQUFDLHVCQUF1QixDQUFDLENBQUM7eUJBQzFDOzZCQUFNOzRCQUNMLE9BQU8sS0FBSyxDQUFDO3lCQUNkO29CQUNILENBQUMsQ0FBQztvQkFDSixJQUFBLHlCQUFLLEVBQUMsU0FBUyxFQUFFLHNCQUFzQixDQUFDO3lCQUNyQyxHQUFHLEVBQUU7eUJBQ0wsT0FBTyxFQUFFO3lCQUNULE1BQU0sQ0FBQyxDQUFDLEtBQUssRUFBRSxFQUFFO3dCQUNoQixJQUFJLEtBQUssSUFBSSxDQUFDLElBQUksS0FBSyxJQUFJLENBQUMsRUFBRTs0QkFDNUIsTUFBTSxJQUFJLEtBQUssQ0FBQyxtQ0FBbUMsQ0FBQyxDQUFDO3lCQUN0RDs2QkFBTTs0QkFDTCxPQUFPLEtBQUssQ0FBQzt5QkFDZDtvQkFDSCxDQUFDLENBQUM7aUJBQUM7YUFFUixDQUFDO1lBQ0YsTUFBTTtTQUNQO0tBRUY7SUFDRCxPQUFPLEtBQUssQ0FBQztBQUNmLENBQUMsQ0FBQztBQS9DVyxRQUFBLFFBQVEsWUErQ25CIn0=