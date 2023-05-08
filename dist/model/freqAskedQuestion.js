"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const schema = {
    question: { type: String, required: true },
    answer: { type: String, required: true },
    type: { type: String, required: true },
};
const freqAskedQuestionsSchema = new mongoose_1.Schema(schema);
exports.default = (0, mongoose_1.model)("freqAskedQuestions", freqAskedQuestionsSchema);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZnJlcUFza2VkUXVlc3Rpb24uanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJtb2RlbC9mcmVxQXNrZWRRdWVzdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOztBQUFBLHVDQUF5QztBQVF6QyxNQUFNLE1BQU0sR0FBRztJQUNiLFFBQVEsRUFBRSxFQUFFLElBQUksRUFBRSxNQUFNLEVBQUUsUUFBUSxFQUFFLElBQUksRUFBRTtJQUMxQyxNQUFNLEVBQUUsRUFBRSxJQUFJLEVBQUUsTUFBTSxFQUFFLFFBQVEsRUFBRSxJQUFJLEVBQUU7SUFDeEMsSUFBSSxFQUFFLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRSxRQUFRLEVBQUUsSUFBSSxFQUFFO0NBQ3ZDLENBQUM7QUFFRixNQUFNLHdCQUF3QixHQUFHLElBQUksaUJBQU0sQ0FBQyxNQUFNLENBQUMsQ0FBQztBQUVwRCxrQkFBZSxJQUFBLGdCQUFLLEVBQ2xCLG9CQUFvQixFQUNwQix3QkFBd0IsQ0FDekIsQ0FBQyJ9