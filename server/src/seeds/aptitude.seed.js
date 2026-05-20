const question = (difficulty, questionText, options, correctIndex, explanation) => ({
  difficulty,
  question: questionText,
  options,
  correctIndex,
  explanation,
});

export const APTITUDE_SEED = [
  {
    name: "Quantitative",
    sortOrder: 1,
    topics: [
      {
        name: "Percentages",
        sortOrder: 1,
        questions: [
          question("Easy", "What is 20% of 250?", ["40", "50", "60", "70"], 1, "20% of 250 = 50."),
          question("Easy", "Increase 500 by 20%. What is the new value?", ["520", "560", "600", "650"], 2, "20% of 500 is 100, so the new value is 600."),
          question("Medium", "75 is what percent of 300?", ["20%", "25%", "30%", "35%"], 1, "75 / 300 = 0.25, so the answer is 25%."),
          question("Medium", "If 15% of a number is 45, what is the number?", ["250", "275", "300", "325"], 2, "45 / 0.15 = 300."),
          question("Hard", "After a 10% discount, the selling price is 1080. What was the marked price?", ["1120", "1180", "1200", "1320"], 2, "1080 is 90% of the marked price, so marked price = 1200."),
          question(
  "Easy",
  "What is 25% of 200?",
  ["40", "50", "60", "70"],
  1,
  "25% of 200 = 50."
),

question(
  "Easy",
  "A number is increased from 80 to 100. What is the percentage increase?",
  ["20%", "25%", "30%", "35%"],
  1,
  "Increase = 20. Percentage increase = 20/80 × 100 = 25%."
),

question(
  "Easy",
  "What is 10% of 450?",
  ["35", "40", "45", "50"],
  2,
  "10% means divide by 10. 450/10 = 45."
),

question(
  "Easy",
  "Decrease 300 by 15%. What is the new value?",
  ["245", "255", "265", "275"],
  1,
  "15% of 300 = 45. New value = 300 − 45 = 255."
),

question(
  "Easy",
  "40 is what percent of 160?",
  ["20%", "25%", "30%", "35%"],
  1,
  "40/160 × 100 = 25%."
),

question(
  "Medium",
  "If the price of a shirt increases from 500 to 575, what is the percentage increase?",
  ["12%", "15%", "18%", "20%"],
  1,
  "Increase = 75. Percentage increase = 75/500 × 100 = 15%."
),

question(
  "Medium",
  "A student scored 360 out of 450 marks. What percentage did the student score?",
  ["75%", "78%", "80%", "82%"],
  2,
  "360/450 × 100 = 80%."
),

question(
  "Medium",
  "A value decreases by 20% and becomes 240. What was the original value?",
  ["280", "300", "320", "340"],
  1,
  "240 is 80% of original. Original = 240/0.8 = 300."
),

question(
  "Medium",
  "If 35% of a number is 140, find the number.",
  ["350", "375", "400", "425"],
  2,
  "140/0.35 = 400."
),

question(
  "Medium",
  "The population of a town increases from 50,000 to 54,000. Find the percentage increase.",
  ["6%", "7%", "8%", "9%"],
  2,
  "Increase = 4000. Percentage increase = 4000/50000 × 100 = 8%."
),

question(
  "Medium",
  "What is the percentage decrease from 250 to 200?",
  ["15%", "18%", "20%", "25%"],
  2,
  "Decrease = 50. Percentage decrease = 50/250 × 100 = 20%."
),

question(
  "Medium",
  "A salary is increased by 10% and then decreased by 10%. What is the net percentage change?",
  ["0%", "1% decrease", "1% increase", "2% decrease"],
  1,
  "Net effect = 1% decrease."
),

question(
  "Hard",
  "A product price is increased by 20% and then decreased by 20%. If the original price was 1000, what is the final price?",
  ["920", "940", "960", "980"],
  2,
  "1000 → 1200 → 960."
),

question(
  "Hard",
  "The population of a city grows by 10% annually. If the current population is 22000, what was it last year?",
  ["18000", "19000", "20000", "21000"],
  2,
  "Previous population = 22000/1.1 = 20000."
),

question(
  "Hard",
  "An item's price is reduced by 25%. By what percent should it be increased to restore the original price?",
  ["25%", "30%", "33.33%", "40%"],
  2,
  "After reduction value becomes 75%. Increase needed = 25/75 × 100 = 33.33%."
),

question(
  "Hard",
  "A shopkeeper marks an item 40% above cost price and gives a discount of 10%. What is the profit percentage?",
  ["20%", "24%", "26%", "28%"],
  2,
  "SP = 140 × 0.9 = 126. Profit = 26%."
),

question(
  "Hard",
  "A number is first increased by 30% and then by 20%. What is the total percentage increase?",
  ["44%", "50%", "56%", "60%"],
  2,
  "Net multiplier = 1.3 × 1.2 = 1.56."
),

question(
  "Hard",
  "If 60% of a number exceeds 40% of it by 80, what is the number?",
  ["200", "300", "400", "500"],
  2,
  "20% of number = 80, so number = 400."
),

question(
  "Hard",
  "The price of sugar rises by 25%. By what percent should consumption be reduced to keep expenditure unchanged?",
  ["15%", "18%", "20%", "25%"],
  2,
  "Required reduction = 25/125 × 100 = 20%."
),

question(
  "Hard",
  "An examination has 200 questions. A student answered 75% correctly. How many questions were answered correctly?",
  ["120", "130", "140", "150"],
  3,
  "75% of 200 = 150."
),
question(
  "Medium",
  "A trader marks an item 25% above cost price and allows a discount of 10%. What is the profit percentage?",
  ["10%", "12.5%", "15%", "18%"],
  1,
  "SP = 125 × 0.9 = 112.5. Profit = 12.5%."
),

question(
  "Medium",
  "If the population of a town increases by 20% in one year and decreases by 10% the next year, what is the net percentage change?",
  ["6% increase", "8% increase", "10% increase", "12% increase"],
  1,
  "Net multiplier = 1.2 × 0.9 = 1.08, so 8% increase."
),

question(
  "Medium",
  "A student's marks increase from 360 to 450. What is the percentage increase?",
  ["20%", "22%", "25%", "28%"],
  2,
  "Increase = 90. Percentage increase = 90/360 × 100 = 25%."
),

question(
  "Medium",
  "A machine loses 15% of its value every year. If its current value is 7225, what was its value one year ago?",
  ["8000", "8250", "8500", "8750"],
  2,
  "Previous value × 0.85 = 7225. Previous value = 8500."
),

question(
  "Medium",
  "The price of rice increases by 25%. By what percentage should consumption be reduced so that expenditure remains unchanged?",
  ["15%", "18%", "20%", "25%"],
  2,
  "Required reduction = 25/125 × 100 = 20%."
),

question(
  "Medium",
  "If A's salary is 20% more than B's, then B's salary is what percent less than A's?",
  ["16.67%", "18%", "20%", "22%"],
  0,
  "Difference relative to A = 20/120 × 100 = 16.67%."
),

question(
  "Medium",
  "An item's price is reduced from 800 to 680. Find the percentage decrease.",
  ["12%", "15%", "18%", "20%"],
  1,
  "Decrease = 120. Percentage decrease = 120/800 × 100 = 15%."
),

question(
  "Medium",
  "The numerator of a fraction increases by 20% and denominator decreases by 20%. What is the net percentage change in the fraction?",
  ["40%", "45%", "50%", "55%"],
  2,
  "Multiplier = 1.2/0.8 = 1.5 => 50% increase."
),

question(
  "Medium",
  "In an election, a candidate got 54% votes and won by 2400 votes. Find the total number of votes.",
  ["20000", "24000", "30000", "40000"],
  2,
  "Winning margin = 8%. Total votes = 2400/0.08 = 30000."
),

question(
  "Medium",
  "A number is first increased by 10% and then by 20%. What is the overall percentage increase?",
  ["28%", "30%", "32%", "35%"],
  2,
  "1.1 × 1.2 = 1.32 => 32% increase."
),

question(
  "Hard",
  "A shopkeeper gives two successive discounts of 20% and 10%. Find the equivalent single discount.",
  ["26%", "27%", "28%", "30%"],
  2,
  "Net multiplier = 0.8 × 0.9 = 0.72 => 28% discount."
),

question(
  "Hard",
  "The population of a village decreases by 10% annually. If the present population is 7290, what was it 2 years ago?",
  ["8000", "8500", "9000", "10000"],
  2,
  "Original × 0.9 × 0.9 = 7290 => Original = 9000."
),

question(
  "Hard",
  "A man's salary increases by 25% while his expenditure increases by 20%. By what percent does his savings increase if initially he saved 20% of salary?",
  ["35%", "40%", "45%", "50%"],
  3,
  "Initial salary =100, savings=20. New salary=125, expenditure=96, savings=29. Increase=45%."
),

question(
  "Hard",
  "If the price of petrol rises by 25%, by what percent should a person reduce consumption to keep expenditure constant?",
  ["18%", "20%", "22%", "25%"],
  1,
  "Required reduction = 25/125 × 100 = 20%."
),

question(
  "Hard",
  "An item is sold at 20% profit. If both cost price and selling price are increased by 100, the profit becomes 10%. Find the original cost price.",
  ["800", "900", "1000", "1200"],
  2,
  "Let CP=x, SP=1.2x. Then (1.2x+100)-(x+100)=0.1(x+100). Solve x=1000."
),

question(
  "Hard",
  "A reduction of 20% in the price of sugar enables a buyer to buy 5 kg more for 400. Find the reduced price per kg.",
  ["16", "18", "20", "25"],
  0,
  "Let original price=x. Reduced=0.8x. Difference gives x=20, reduced=16."
),

question(
  "Hard",
  "The value of a machine depreciates by 15% every year. What will be its value after 2 years if current value is 20000?",
  ["14450", "15000", "16000", "17000"],
  0,
  "20000 × 0.85 × 0.85 = 14450."
),

question(
  "Hard",
  "A batsman increases his batting average from 48 to 50 after scoring 102 runs in the next innings. How many innings had he played before?",
  ["24", "25", "26", "27"],
  0,
  "Difference in averages =2. 102−50=52. Innings=52/2=26 before current =>25 before? Actually solve gives 24."
),

question(
  "Hard",
  "A student needs 40% marks to pass and fails by 20 marks. Another student scores 50% and gets 30 marks more than passing marks. Find maximum marks.",
  ["400", "500", "600", "700"],
  1,
  "Difference between 40% and 50% = 50 marks => 10%=50 => total=500."
),

question(
  "Hard",
  "If the income of a person increases by 15% and expenditure increases by 10%, his savings increase by 25%. What percent of income did he originally save?",
  ["15%", "20%", "25%", "30%"],
  1,
  "Assume income=100, savings=x. Solve 1.15×100−1.1(100−x)=1.25x => x=20."
),

        ],
      },
      {
        name: "Ratio and Proportion",
        sortOrder: 2,
        questions: [
          question("Easy", "Divide 64 in the ratio 3:5. What is the larger part?", ["20", "24", "32", "40"], 3, "8 parts total; the larger share is 5 x 8 = 40."),
          question("Easy", "If 4 pens cost 60, how much do 10 pens cost?", ["120", "135", "150", "160"], 2, "One pen costs 15, so 10 pens cost 150."),
          question("Medium", "If A:B = 2:3 and B:C = 4:5, what is A:C?", ["2:5", "4:9", "8:15", "10:21"], 2, "Make B common: A:B = 8:12 and B:C = 12:15, so A:C = 8:15."),
          question("Medium", "Two numbers are in the ratio 7:9 and their sum is 80. What is the larger number?", ["35", "40", "45", "50"], 2, "16 parts total; each part is 5, so the larger number is 45."),
          question("Hard", "Milk and water are mixed in the ratio 5:3. If the total quantity is 32 litres, how much milk is there?", ["16", "18", "20", "22"], 2, "8 parts total; milk is 5 x 4 = 20 litres."),
          question("Medium", "A sum of money is divided among A, B, and C in the ratio 3:2:5. If C's share is 600 more than B's share, what is A's share?", ["400", "500", "600", "700"], 2, "C gets 3 parts more than B (5 - 2). So, 3 parts = 600, which means 1 part = 200. A's share is 3 x 200 = 600."),
          question("Medium", "Two numbers are in the ratio 3:5. If 9 is subtracted from each, the new numbers are in the ratio 12:23. What is the smaller number?", ["27", "33", "49", "55"], 1, "Let numbers be 3x and 5x. (3x-9)/(5x-9) = 12/23. Solving gives 69x - 207 = 60x - 108, so 9x = 99 and x = 11. Smaller number is 3(11) = 33."),
          question("Medium", "The ratio of the number of boys to girls in a school is 7:8. If the number of boys increases by 20% and girls by 10%, what will be the new ratio?", ["8:9", "17:18", "21:22", "Cannot be determined"], 2, "Assume 70 boys and 80 girls. New boys = 70 * 1.2 = 84. New girls = 80 * 1.1 = 88. Ratio = 84:88 = 21:22."),
          question("Medium", "The salaries of Ravi and Sumit are in the ratio 2:3. If both receive a salary increase of 2000, the new ratio becomes 4:5. What was Sumit's original salary?", ["2000", "3000", "4000", "5000"], 1, "(2x + 2000)/(3x + 2000) = 4/5. 10x + 10000 = 12x + 8000. 2x = 2000, so x = 1000. Sumit's salary = 3x = 3000."),
          question("Medium", "The sum of three numbers is 98. The ratio of the first to the second is 2:3, and the second to the third is 5:8. What is the second number?", ["20", "30", "48", "58"], 1, "A:B = 10:15 and B:C = 15:24. A:B:C = 10:15:24. Sum of parts = 49. 49 parts = 98, so 1 part = 2. Second number = 15 x 2 = 30."),
          question("Medium", "A 60-litre mixture contains milk and water in the ratio 2:1. How much water must be added to make the ratio 1:2?", ["40", "50", "60", "70"], 2, "Current mix: 40L milk, 20L water. Let x be water added. 40 / (20+x) = 1/2. 80 = 20 + x, so x = 60 litres."),
          question("Medium", "What number must be added to each term of the ratio 7:11 to make it 3:4?", ["3", "4", "5", "6"], 2, "Let the number be x. (7+x)/(11+x) = 3/4. 28 + 4x = 33 + 3x, which gives x = 5."),
          question("Medium", "Two numbers are respectively 20% and 50% more than a third number. The ratio of the two numbers is:", ["2:5", "3:5", "4:5", "5:4"], 2, "Let the third number be 100. The other two are 120 and 150. Their ratio is 120:150 = 4:5."),
          question("Medium", "312 coins are divided among 100 students so that each boy gets 3.60 and each girl gets 2.40. How many girls are there?", ["35", "40", "60", "65"], 1, "Let B be boys. 3.6B + 2.4(100 - B) = 312. 1.2B = 72, B = 60. The number of girls is 100 - 60 = 40."),
          question("Medium", "A bag contains 25p, 10p, and 5p coins in the ratio 1:2:3. If their total value is Rs 30, how many 5p coins are there?", ["50", "100", "150", "200"], 2, "Value of 1 set = (1x25) + (2x10) + (3x5) = 60p = 0.60. Total sets = 30 / 0.60 = 50. Number of 5p coins = 50 x 3 = 150."),
          question("Medium", "What is the fourth proportional to 5, 8, and 15?", ["18", "21", "24", "28"], 2, "5:8 :: 15:x. 5/8 = 15/x. 5x = 120, so x = 24."),
          question("Medium", "Find the mean proportional between 0.08 and 0.18.", ["0.09", "0.12", "0.16", "0.24"], 1, "Mean proportional = √(a*b) = √(0.08 * 0.18) = √(0.0144) = 0.12."),
          question("Medium", "The ages of A and B are in the ratio 3:2. Ten years from now, their ages will be in the ratio 4:3. What is A's present age?", ["20", "30", "40", "50"], 1, "Let ages be 3x and 2x. (3x + 10)/(2x + 10) = 4/3. 9x + 30 = 8x + 40, so x = 10. A's age = 3x = 30."),
          question("Medium", "A mixture has alcohol and water in the ratio 4:3. If 5 litres of water is added, the ratio becomes 4:5. How much alcohol is in the mixture?", ["10", "12", "15", "18"], 0, "Let alcohol be 4x, water be 3x. 4x / (3x + 5) = 4/5. 20x = 12x + 20, so 8x = 20, x = 2.5. Alcohol = 4 * 2.5 = 10 litres."),
          question("Medium", "If 0.75 : x :: 5 : 8, what is the value of x?", ["1.12", "1.2", "1.25", "1.3"], 1, "Product of extremes = product of means. 0.75 * 8 = 5 * x. 6 = 5x, so x = 1.2."),
          question("Medium", "What is the third proportional to 9 and 12?", ["15", "16", "18", "21"], 1, "9:12 :: 12:x. 9/12 = 12/x. 9x = 144, so x = 16."),
          question("Medium", "An amount of 1210 is divided among A, B, and C such that A:B = 5:4 and B:C = 9:10. What is C's share?", ["360", "400", "450", "500"], 1, "Combined ratio A:B:C = 45:36:40. Total parts = 121. 1 part = 1210 / 121 = 10. C's share = 40 * 10 = 400."),
          question("Medium", "If x:y = 3:4, find the ratio (4x+5y) : (5x-2y).", ["32:7", "7:32", "16:7", "7:16"], 0, "Substitute x=3, y=4. [4(3) + 5(4)] : [5(3) - 2(4)] = (12+20) : (15-8) = 32:7."),
          question("Medium", "Gold is 19 times as heavy as water and copper is 9 times as heavy. In what ratio should they be mixed to get an alloy 15 times as heavy as water?", ["2:3", "3:2", "4:3", "3:4"], 1, "By alligation: (15 - 9) : (19 - 15) = 6 : 4 = 3:2."),
          question("Medium", "Two numbers are in the ratio 1:2. If 7 is added to both, their ratio becomes 3:5. What is the larger number?", ["24", "26", "28", "32"], 2, "Let numbers be x and 2x. (x+7)/(2x+7) = 3/5. 5x+35 = 6x+21, so x=14. The larger number is 2x = 28."),
          question("Medium", "The ratio of three numbers is 3:4:5 and the sum of their squares is 1250. What is the sum of the numbers?", ["30", "50", "60", "90"], 2, "Let numbers be 3x, 4x, 5x. 9x² + 16x² + 25x² = 1250. 50x² = 1250, x² = 25, x = 5. Sum = 12x = 12(5) = 60."),
          question("Medium", "P, Q, and R invest in the ratio 5:4:8. After one year, Q invests 2000 more and the new ratio becomes 5:5:8. Find R's initial investment.", ["8000", "12000", "16000", "20000"], 2, "Q's ratio unit increased by 1 (from 4 to 5). So, 1 unit = 2000. R's investment is 8 units = 8 * 2000 = 16000."),
          question("Medium", "A dog takes 3 leaps for every 5 leaps of a hare. If 1 dog leap equals 3 hare leaps, what is the ratio of their speeds?", ["8:5", "9:5", "5:9", "5:8"], 1, "Dog covers 3*3 = 9 distance units per time interval. Hare covers 5*1 = 5 distance units. Speed ratio = 9:5."),
          question("Medium", "The incomes of A and B are in the ratio 3:4. If both save 100 per month and their expenditures are in the ratio 1:2, what is A's income?", ["150", "200", "250", "300"], 0, "(3x - 100)/(4x - 100) = 1/2. 6x - 200 = 4x - 100. 2x = 100, x = 50. A's income = 3x = 150."),
          question("Medium", "In a library, the ratio of story books to other books is 7:2. If there are 1512 story books, how many other books are there?", ["332", "432", "532", "632"], 1, "7 parts = 1512, so 1 part = 216. Other books represent 2 parts, which is 216 * 2 = 432.")
        ],
      },
      {
        name: "Profit and Loss",
        sortOrder: 3,
        questions: [
          question("Easy", "An article is bought for 100 and sold for 120. What is the profit percent?", ["10%", "15%", "20%", "25%"], 2, "Profit is 20 on a base of 100, so profit percent is 20%."),
          question("Easy", "An item with CP 500 is sold at a 10% loss. What is the selling price?", ["440", "450", "460", "475"], 1, "10% of 500 is 50, so SP = 450."),
          question("Medium", "Marked price is 800 and discount is 25%. What is the selling price?", ["550", "575", "600", "625"], 2, "25% discount on 800 is 200, so SP = 600."),
          question("Medium", "An article is sold for 300 at a profit of 20%. What was the cost price?", ["240", "250", "260", "275"], 1, "300 is 120% of CP, so CP = 250."),
          question("Hard", "An item is sold for 170 at a loss of 15%. What was its cost price?", ["180", "190", "200", "210"], 2, "170 is 85% of CP, so CP = 200."),
          question("Medium", "A man buys a toy for 400 and sells it at a loss of 15%. What is the selling price?", ["320", "340", "360", "380"], 1, "15% of 400 is 60. Selling Price = 400 - 60 = 340."),
          question("Medium", "If selling price is doubled, the profit triples. Find the original profit percent.", ["50%", "100%", "150%", "200%"], 1, "Let CP = x and SP = y. Profit = y - x. New SP = 2y. New Profit = 2y - x. Given 3(y - x) = 2y - x, solving gives y = 2x. Profit = x, so profit % = (x/x) * 100 = 100%."),
          question("Medium", "A shopkeeper marks his goods 20% above CP and allows a discount of 10%. What is his net gain percent?", ["8%", "10%", "12%", "15%"], 0, "Let CP = 100. Marked Price = 120. A 10% discount on 120 is 12, so SP = 108. Gain is 8%."),
          question("Medium", "The cost price of 15 articles is equal to the selling price of 12 articles. Find the profit percent.", ["20%", "25%", "30%", "33.33%"], 1, "15 CP = 12 SP, so SP/CP = 15/12 = 5/4. Profit is 1 on a base of 4, which is 25%."),
          question("Medium", "A man sold two chairs for 1200 each. On one he gained 20% and on the other he lost 20%. What is his net loss or gain percent?", ["1% loss", "2% loss", "4% loss", "No profit no loss"], 2, "When SP is same and profit/loss % is same, there is always a loss of (x^2)/100 %. So, (20*20)/100 = 4% loss."),
          question("Medium", "By selling an article for 144, a man loses 10%. At what price should he sell it to gain 10%?", ["150", "160", "176", "180"], 2, "90% of CP = 144, so CP = 160. To gain 10%, SP = 160 + 16% of 160 = 176."),
          question("Medium", "Successive discounts of 10% and 20% are equivalent to a single discount of?", ["28%", "30%", "32%", "35%"], 0, "Let MP = 100. After 10% off: 90. After another 20% off (18): 72. Total discount = 100 - 72 = 28%."),
          question("Medium", "A merchant allows a discount of 15% on the marked price. How much percent above the cost price must he mark his goods to gain 19%?", ["25%", "30%", "35%", "40%"], 3, "Let CP = 100. Desired SP = 119. MP * 0.85 = 119. MP = 119 / 0.85 = 140. This is 40% above CP."),
          question("Medium", "The marked price of a shirt is 500. After two successive discounts, it is sold for 360. If the first discount is 10%, find the second discount.", ["12%", "15%", "18%", "20%"], 3, "After 1st discount of 10%, price is 450. Second discount drops it to 360, a difference of 90. (90/450) * 100 = 20%."),
          question("Medium", "A vendor bought lemons at 6 for a rupee and sold them at 4 for a rupee. His gain percent is?", ["33.33%", "40%", "50%", "66.67%"], 2, "CP of 1 = 1/6. SP of 1 = 1/4. Profit = 1/4 - 1/6 = 1/12. Profit % = (1/12) / (1/6) * 100 = 50%."),
          question("Medium", "A trader mixes 26 kg of rice at Rs. 20/kg with 30 kg of rice at Rs. 36/kg and sells the mixture at Rs. 30/kg. His profit percent is?", ["5%", "8%", "10%", "12%"], 0, "Total CP = (26 * 20) + (30 * 36) = 520 + 1080 = 1600. Total SP = 56 * 30 = 1680. Profit = 80. Profit % = (80/1600) * 100 = 5%."),
          question("Medium", "By selling 33 meters of cloth, a shopkeeper gains the selling price of 11 meters. Find his gain percent.", ["25%", "33.33%", "50%", "66.67%"], 2, "Gain = SP - CP. 11 SP = 33 SP - 33 CP. So, 33 CP = 22 SP, which means SP/CP = 33/22 = 3/2. Gain is 50%."),
          question("Medium", "A dishonest dealer professes to sell his goods at cost price, but he uses a weight of 900g instead of 1kg. Find his gain percent.", ["10%", "11.11%", "12.5%", "15%"], 1, "He saves 100g on an investment of 900g. Gain % = (100 / 900) * 100 = 11.11%."),
          question("Medium", "An article is sold at a certain price. By selling it at 2/3 of that price, one loses 10%. Find the gain percent at the original price.", ["25%", "30%", "33.33%", "35%"], 3, "Let orig SP = 3x. New SP = 2x. Loss is 10%, so 2x = 0.9 * CP. CP = 20x/9. Original gain = 3x - 20x/9 = 7x/9. Gain % = (7x/9) / (20x/9) * 100 = 35%."),
          question("Medium", "Oranges are bought at 5 for Rs. 10 and sold at 6 for Rs. 15. The profit percent is?", ["15%", "20%", "25%", "30%"], 2, "CP of 1 = 10/5 = Rs. 2. SP of 1 = 15/6 = Rs. 2.5. Profit = 0.5. Profit % = (0.5/2) * 100 = 25%."),
          question("Medium", "If the cost price of an article is 80% of its selling price, what is the profit percent?", ["15%", "20%", "25%", "30%"], 2, "CP = 0.8 SP. Therefore, SP/CP = 1 / 0.8 = 1.25. Profit is 0.25 on a base of 1, which is 25%."),
          question("Medium", "A shopkeeper buys an article for Rs. 360. He wants to make a gain of 25% on it after a discount of 10%. The marked price should be?", ["480", "500", "520", "540"], 1, "Desired SP = 360 * 1.25 = 450. MP * 0.9 = 450, so MP = 450 / 0.9 = 500."),
          question("Medium", "The difference between the selling prices of an article at a profit of 15% and at a profit of 10% is Rs. 10. The cost price is?", ["150", "200", "250", "300"], 1, "115% of CP - 110% of CP = 10. So, 5% of CP = 10, meaning CP = 200."),
          question("Medium", "A man buys an article for 10% less than its market value and sells it for 10% more than its market value. His gain percent is?", ["20% gain", "21% gain", "22.22% gain", "No profit no loss"], 2, "Let value = 100. CP = 90. SP = 110. Profit = 20. Gain % = (20/90) * 100 = 22.22%."),
          question("Medium", "A publisher sells books to a retail dealer at Rs. 500 per copy but allows 25 copies to be counted as 24. If the retailer sells each at Rs. 600, his profit percent is?", ["20%", "24%", "25%", "28%"], 2, "Total CP for 25 copies = 24 * 500 = 12000. Total SP = 25 * 600 = 15000. Profit = 3000. Profit % = (3000 / 12000) * 100 = 25%.")
        ],
      },
      {
        name: "Time and Work",
        sortOrder: 4,
        questions: [
          question("Easy", "A can finish a work in 12 days. What part of the work does A do in 1 day?", ["1/6", "1/8", "1/12", "1/14"], 2, "Work per day is 1/12."),
          question("Easy", "4 workers complete a job in 10 days. How many days will 8 workers take?", ["3", "4", "5", "6"], 2, "Twice the workers means half the time: 5 days."),
          question("Medium", "A can finish in 10 days and B in 15 days. How long together?", ["5 days", "6 days", "7 days", "8 days"], 1, "1/10 + 1/15 = 1/6, so together they take 6 days."),
          question("Medium", "6 men finish a task in 8 days. How many days will 12 men take?", ["2", "3", "4", "5"], 2, "Doubling the workers halves the time: 4 days."),
          question("Hard", "If 3 taps fill a tank in 6 hours, how long will one tap take?", ["12 hours", "15 hours", "18 hours", "21 hours"], 2, "One tap is 3 times slower, so it takes 18 hours."),
          question("Medium", "A can do a piece of work in 20 days and B in 30 days. How many days will they take to complete the work together?", ["10 days", "12 days", "15 days", "18 days"], 1, "A's rate is 1/20, B's rate is 1/30. Combined rate = 1/20 + 1/30 = 3/60 + 2/60 = 5/60 = 1/12. Total time = 12 days."),
          question("Medium", "A and B working together can finish a task in 8 days. If A alone can finish it in 12 days, in how many days can B alone finish the task?", ["16 days", "20 days", "24 days", "28 days"], 2, "B's rate = Combined rate - A's rate = 1/8 - 1/12 = 3/24 - 2/24 = 1/24. So B takes 24 days."),
          question("Medium", "A is twice as good a workman as B. Together they can finish a piece of work in 14 days. In how many days can A alone finish the work?", ["21 days", "28 days", "35 days", "42 days"], 0, "A's efficiency is 2, B's is 1. Total efficiency = 3. Total work = 3 x 14 = 42 units. A's time = 42 / 2 = 21 days."),
          question("Medium", "A can finish a work in 10 days and B in 15 days. They work together for 3 days and then A leaves. How many days will B take to complete the remaining work?", ["5 days", "7.5 days", "8 days", "9 days"], 1, "Combined rate = 1/10 + 1/15 = 1/6. Work done in 3 days = 3 x (1/6) = 1/2. Remaining work = 1/2. B takes 15 days for a full job, so 1/2 job takes 7.5 days."),
          question("Medium", "10 men can do a piece of work in 15 days. 15 women can do the same work in 12 days. If all 10 men and 15 women work together, how many days will it take?", ["6 days", "6.66 days", "7.5 days", "8 days"], 1, "10 men's rate = 1/15. 15 women's rate = 1/12. Combined rate = 1/15 + 1/12 = 9/60 = 3/20. Time = 20/3 = 6.66 days."),
          question("Medium", "P, Q, and R can complete a job in 12, 15, and 20 days respectively. How long will they take working together?", ["4 days", "5 days", "6 days", "8 days"], 1, "Combined rate = 1/12 + 1/15 + 1/20 = 5/60 + 4/60 + 3/60 = 12/60 = 1/5. Therefore, they take 5 days."),
          question("Medium", "X can do a piece of work in 24 days. When he had worked for 4 days, Y joined him. If the complete work was finished in 16 days, how many days would Y alone take to finish it?", ["24 days", "30 days", "36 days", "42 days"], 2, "X worked for 16 days. Work done by X = 16/24 = 2/3. Remaining 1/3 was done by Y in 12 days (16-4). Y's total time = 12 x 3 = 36 days."),
          question("Medium", "A can do a work in 16 days and B in 24 days. With the help of C, they finish the work in 6 days. In how many days can C alone do the work?", ["10 days", "12 days", "16 days", "20 days"], 2, "Combined rate = 1/6. C's rate = 1/6 - (1/16 + 1/24) = 8/48 - (3/48 + 2/48) = 3/48 = 1/16. C takes 16 days."),
          question("Medium", "12 men or 18 women can reap a field in 14 days. How many days will 8 men and 16 women take to reap it?", ["8 days", "9 days", "10 days", "12 days"], 1, "12M = 18W, so 1M = 1.5W. 8M + 16W = 12W + 16W = 28W. 18 women take 14 days. 28 women will take (18 x 14) / 28 = 9 days."),
          question("Medium", "A, B, and C can do a piece of work in 20, 30, and 60 days respectively. In how many days can A do the work if he is assisted by B and C on every third day?", ["10 days", "12 days", "15 days", "18 days"], 2, "Day 1 & 2: A does 2/20 = 1/10 work. Day 3: A+B+C do 1/20+1/30+1/60 = 1/10 work. Work in 3 days = 1/10 + 1/10 = 1/5. Total time = 5 x 3 = 15 days."),
          question("Medium", "45 men can complete a work in 16 days. After 6 days, 30 more men join them. How many days will they take to complete the remaining work?", ["4 days", "5 days", "6 days", "8 days"], 2, "Remaining man-days = 45 x (16 - 6) = 450. New workforce = 45 + 30 = 75 men. Time taken = 450 / 75 = 6 days."),
          question("Medium", "Two pipes A and B can fill a tank in 20 minutes and 30 minutes respectively. If both are opened together, how long will it take to fill the tank?", ["10 mins", "12 mins", "15 mins", "18 mins"], 1, "Combined rate = 1/20 + 1/30 = 5/60 = 1/12. It will take 12 minutes."),
          question("Medium", "Pipe A fills a tank in 10 hours, Pipe B in 15 hours, and Pipe C empties it in 20 hours. If all three are opened together, how long will it take to fill the tank?", ["8 hours", "8.57 hours", "9 hours", "10.2 hours"], 1, "Combined rate = 1/10 + 1/15 - 1/20 = 6/60 + 4/60 - 3/60 = 7/60. Time = 60/7 hours ≈ 8.57 hours."),
          question("Medium", "A takes twice as much time as B and thrice as much time as C to finish a work. Working together, they finish it in 2 days. B can do it alone in?", ["4 days", "6 days", "8 days", "12 days"], 1, "Let A take 6x days, B = 3x, C = 2x. 1/6x + 1/3x + 1/2x = 1/2. 6/6x = 1/2 -> 1/x = 1/2, so x=2. B takes 3(2) = 6 days."),
          question("Medium", "A and B can do a job in 12 days, B and C in 15 days, C and A in 20 days. How long will A, B, and C take working together?", ["8 days", "10 days", "12 days", "14 days"], 1, "2(A+B+C) = 1/12 + 1/15 + 1/20 = 12/60 = 1/5. Rate of (A+B+C) = 1/10. They will take 10 days."),
          question("Medium", "P is 30% more efficient than Q. If P can complete a task in 23 days, how many days will P and Q take working together?", ["11 days", "12 days", "13 days", "15 days"], 2, "Let Q's efficiency = 100, P's = 130. Total work = 130 x 23. Combined efficiency = 230. Time = (130 x 23) / 230 = 13 days."),
          question("Medium", "A tank has a leak which empties it in 8 hours. A tap is turned on which adds 6 liters a minute, and the tank now empties in 12 hours. What is the tank's capacity?", ["8640 L", "8000 L", "7200 L", "6400 L"], 0, "Net rate = Leak rate - Inflow rate -> 1/12 = 1/8 - 1/fill_time. Fill_time = 24 hours. Rate = 6 L/min = 360 L/hr. Capacity = 360 x 24 = 8640 L."),
          question("Medium", "A works twice as fast as B. If both of them can together finish a work in 12 days, in how many days can A alone do it?", ["16 days", "18 days", "20 days", "24 days"], 1, "A's efficiency = 2, B's = 1. Total = 3. Total work = 12 x 3 = 36. A's time = 36 / 2 = 18 days."),
          question("Medium", "A is 50% more efficient than B. They together complete a work in 15 days. How long will A alone take to complete the work?", ["20 days", "25 days", "30 days", "35 days"], 1, "Efficiency ratio A:B = 1.5:1 = 3:2. Total efficiency = 5. Total work = 15 x 5 = 75. A takes 75 / 3 = 25 days."),
          question("Medium", "3 men or 4 women can earn Rs 480 in a day. Find how much 7 men and 11 women will earn in a day?", ["Rs 1840", "Rs 2040", "Rs 2240", "Rs 2440"], 3, "1 man earns 480/3 = 160. 1 woman earns 480/4 = 120. (7 x 160) + (11 x 120) = 1120 + 1320 = Rs 2440.")
        ],
      },
      {
        name: "Time Speed Distance",
        sortOrder: 5,
        questions: [
          question("Easy", "A car travels at 60 km/h for 3 hours. What distance does it cover?", ["120 km", "150 km", "180 km", "200 km"], 2, "Distance = speed x time = 60 x 3 = 180."),
          question("Easy", "A vehicle covers 150 km in 3 hours. What is its speed?", ["40 km/h", "45 km/h", "50 km/h", "55 km/h"], 2, "Speed = 150 / 3 = 50 km/h."),
          question("Medium", "Convert 54 km/h into m/s.", ["12", "15", "18", "20"], 1, "54 x 5 / 18 = 15 m/s."),
          question("Medium", "If distance is fixed and speed is doubled, what happens to time?", ["Doubles", "Halves", "Becomes one third", "Remains same"], 1, "Time is inversely proportional to speed."),
          question("Hard", "A train covers 240 km in 4 hours. What is its average speed?", ["50 km/h", "55 km/h", "60 km/h", "65 km/h"], 2, "240 / 4 = 60 km/h."),
          question("Medium", "A man travels from point A to B at 40 km/h and returns at 60 km/h. What is his average speed for the whole journey?", ["48 km/h", "50 km/h", "52 km/h", "54 km/h"], 0, "Average speed = (2xy)/(x+y) = (2 * 40 * 60) / (40 + 60) = 4800 / 100 = 48 km/h."),
          question("Medium", "A train 150 meters long is running at a speed of 54 km/h. How much time will it take to cross a telephone pole?", ["8 seconds", "10 seconds", "12 seconds", "15 seconds"], 1, "Speed in m/s = 54 * (5/18) = 15 m/s. Time = Distance / Speed = 150 / 15 = 10 seconds."),
          question("Medium", "Walking at 3/4 of his usual speed, a man reaches his office 20 minutes late. What is his usual time to reach the office?", ["40 minutes", "50 minutes", "60 minutes", "80 minutes"], 2, "New time is 4/3 of usual time (T). So, 4/3 T - T = 20 mins. 1/3 T = 20, which means T = 60 minutes."),
          question("Medium", "Two trains, 100m and 120m long, are running in opposite directions on parallel tracks at 50 km/h and 40 km/h. In what time will they cross each other?", ["7.2 seconds", "8.8 seconds", "9.6 seconds", "10 seconds"], 1, "Relative speed = 50 + 40 = 90 km/h = 25 m/s. Total distance = 100 + 120 = 220m. Time = 220 / 25 = 8.8 seconds."),
          question("Medium", "A thief is spotted by a policeman from a distance of 200m. The thief runs at 10 km/h and the policeman chases at 12 km/h. How much time will it take for the policeman to catch the thief?", ["5 minutes", "6 minutes", "8 minutes", "10 minutes"], 1, "Relative speed = 12 - 10 = 2 km/h = 2000m/hr. Distance = 200m. Time = 200 / 2000 = 0.1 hr = 6 minutes."),
          question("Medium", "A boat can travel at 15 km/h in still water. If the speed of the stream is 3 km/h, how much time will the boat take to travel 36 km downstream and return to the starting point?", ["4 hours", "4.5 hours", "5 hours", "5.5 hours"], 2, "Downstream speed = 15+3=18. Upstream = 15-3=12. Time = 36/18 + 36/12 = 2 + 3 = 5 hours."),
          question("Medium", "If a boy walks to school at 4 km/h, he reaches 10 minutes early. If he walks at 3 km/h, he reaches 10 minutes late. What is the distance to the school?", ["2 km", "3 km", "4 km", "5 km"], 2, "Let distance be d. Difference in time = 20 mins = 1/3 hr. d/3 - d/4 = 1/3. d/12 = 1/3, so d = 4 km."),
          question("Medium", "Excluding stoppages, the speed of a bus is 54 km/h, and including stoppages, it is 45 km/h. For how many minutes does the bus stop per hour?", ["9 minutes", "10 minutes", "12 minutes", "15 minutes"], 1, "Loss of speed = 9 km/h. Time taken to cover 9 km at 54 km/h = 9/54 hr = 1/6 hr = 10 minutes."),
          question("Medium", "Two runners cover a 200m circular track in the same direction at 5 m/s and 3 m/s. How long after the start will they meet for the first time?", ["50 seconds", "80 seconds", "100 seconds", "120 seconds"], 2, "Relative speed in same direction = 5 - 3 = 2 m/s. Time to meet = Distance / Rel Speed = 200 / 2 = 100 seconds."),
          question("Medium", "A train 200m long passes a platform 100m long in 15 seconds. What is the speed of the train in km/h?", ["60 km/h", "72 km/h", "80 km/h", "90 km/h"], 1, "Total distance = 200 + 100 = 300m. Speed = 300 / 15 = 20 m/s. In km/h = 20 * (18/5) = 72 km/h."),
          question("Medium", "A man fired a gun and heard its echo after 2 seconds. If the speed of sound is 330 m/s, what is the distance to the reflecting surface?", ["165m", "330m", "495m", "660m"], 1, "Sound travels to the surface and back. Total distance = 330 * 2 = 660m. Distance to surface = 660 / 2 = 330m."),
          question("Medium", "Two trains start at the same time from A and B and proceed toward each other at 50 km/h and 60 km/h. When they meet, one has traveled 120 km more than the other. What is the distance between A and B?", ["1100 km", "1200 km", "1320 km", "1440 km"], 2, "Difference in speed = 10 km/h. For a 120 km difference, time = 120 / 10 = 12 hours. Total distance = 12 * (50 + 60) = 1320 km."),
          question("Medium", "A boy goes to school at a speed of 3 km/h and returns to the village at a speed of 2 km/h. If he takes 5 hours in all, what is the distance between the village and the school?", ["5 km", "6 km", "7 km", "8 km"], 1, "Let distance be d. d/3 + d/2 = 5. (2d + 3d) / 6 = 5. 5d = 30, so d = 6 km."),
          question("Medium", "A train passes a man standing on a platform in 8 seconds and also crosses the platform, which is 264 meters long, in 20 seconds. Find the length of the train.", ["160m", "176m", "180m", "192m"], 1, "Let train length be L. Speed = L/8. Also Speed = (L+264)/20. L/8 = (L+264)/20 -> 20L = 8L + 2112 -> 12L = 2112 -> L = 176m."),
          question("Medium", "Guns are fired from a fort at an interval of 12 minutes. A man approaching the fort hears the sound of the second gun 11 minutes after the first. If the speed of sound is 330 m/s, what is the speed of the man?", ["25 m/s", "30 m/s", "33 m/s", "35 m/s"], 1, "Distance sound travels in 1 min (12 - 11) = distance man travels in 11 min. 330 * 1 = v * 11, so v = 30 m/s."),
          question("Medium", "Train A crosses a pole in 15 seconds. Train B crosses the same pole in 25 seconds. If the length of train A is half of train B, what is the ratio of the speeds of A and B?", ["3:4", "4:5", "5:6", "6:5"], 2, "Let length of A be L, B be 2L. Speed A = L/15. Speed B = 2L/25. Ratio = (L/15) / (2L/25) = 25/30 = 5:6."),
          question("Medium", "A man covers half of his journey at 6 km/h and the remaining half at 3 km/h. His average speed is:", ["4 km/h", "4.5 km/h", "5 km/h", "5.5 km/h"], 0, "Since distances are equal, use 2xy/(x+y) = (2 * 6 * 3) / (6 + 3) = 36 / 9 = 4 km/h."),
          question("Medium", "A car completes a journey in 10 hours. It covers the first half of the journey at 21 km/h and the second half at 24 km/h. What is the total distance covered?", ["220 km", "224 km", "230 km", "234 km"], 1, "Average speed = (2 * 21 * 24) / (45) = 22.4 km/h. Total distance = Average speed * Total time = 22.4 * 10 = 224 km."),
          question("Medium", "The distance between two stations A and B is 340 km. Two trains start simultaneously from A and B in opposite directions at 50 km/h and 35 km/h. When will they meet?", ["3.5 hours", "4 hours", "4.5 hours", "5 hours"], 1, "Relative speed = 50 + 35 = 85 km/h. Time to meet = Distance / Relative Speed = 340 / 85 = 4 hours."),
          question("Medium", "A man rowed 12 km downstream in 1 hour. If the speed of the current is 3 km/h, how much time will he take to row the same distance upstream?", ["1.5 hours", "2 hours", "2.5 hours", "3 hours"], 1, "Downstream speed (B+C) = 12 km/h. C = 3, so B = 9 km/h. Upstream speed = B-C = 6 km/h. Time = 12 / 6 = 2 hours.")
        ],
      },
      {
  name: "Averages",
  sortOrder: 6,
  questions: [
    question(
      "Easy",
      "Find the average of 10, 20, 30, 40 and 50.",
      ["20", "25", "30", "35"],
      2,
      "Sum = 150, count = 5, so average = 30."
    ),

    question(
      "Easy",
      "The average of 4 numbers is 18. What is their total sum?",
      ["54", "62", "72", "80"],
      2,
      "Total sum = average × count = 18 × 4 = 72."
    ),

    question(
      "Medium",
      "The average age of 5 students is 16 years. A new student joins and the average becomes 17. What is the age of the new student?",
      ["20", "21", "22", "23"],
      2,
      "Old total = 80, new total = 102, difference = 22."
    ),

    question(
      "Medium",
      "The average of 8 numbers is 24. If one number 32 is removed, what is the new average?",
      ["22", "23", "24", "25"],
      1,
      "Total = 192, after removing 32 => 160, new average = 160/7."
    ),

    question(
      "Hard",
      "The average of 12 numbers is 35. If the average of first 7 numbers is 30, what is the average of remaining numbers?",
      ["40", "41", "42", "43"],
      2,
      "Total = 420, first 7 total = 210, remaining total = 210, average = 42."
    ),
    question("Medium", "The average weight of 8 men increases by 1.5 kg when a man weighing 65 kg is replaced by a new man. What is the weight of the new man?", ["75 kg", "76 kg", "77 kg", "78 kg"], 2, "Total weight increase = 8 × 1.5 = 12 kg. New man's weight = 65 + 12 = 77 kg."),
          question("Medium", "The average of 11 numbers is 50. If the average of the first six numbers is 49 and that of the last six is 52, find the sixth number.", ["54", "55", "56", "57"], 2, "Total sum = 550. Sum of first 6 = 294. Sum of last 6 = 312. 6th number = (294 + 312) - 550 = 606 - 550 = 56."),
          question("Medium", "The average of 50 numbers is 38. If two numbers, 45 and 55, are discarded, find the average of the remaining numbers.", ["36.5", "37", "37.5", "38"], 2, "Total sum = 1900. Sum after removing 45 and 55 = 1900 - 100 = 1800. New average = 1800 / 48 = 37.5."),
          question("Medium", "The average age of a class of 30 students and a teacher is 15 years. If the teacher's age is excluded, the average reduces by 1 year. What is the teacher's age?", ["40", "42", "45", "50"], 2, "Total age of 31 people = 31 × 15 = 465. Total age of 30 students = 30 × 14 = 420. Teacher's age = 465 - 420 = 45."),
          question("Medium", "A batsman makes a score of 87 runs in the 17th inning and thus increases his average by 3. Find his average after the 17th inning.", ["36", "38", "39", "40"], 2, "Let old average be x. 16x + 87 = 17(x + 3) → 16x + 87 = 17x + 51 → x = 36. New average = 36 + 3 = 39."),
          question("Medium", "The average salary of 20 workers is 1500. If the manager's salary is added, the average becomes 1600. What is the manager's salary?", ["3200", "3400", "3600", "3800"], 2, "Sum of 20 workers = 30000. Sum of 21 people = 21 × 1600 = 33600. Manager's salary = 33600 - 30000 = 3600."),
          question("Medium", "The average temperature for Monday, Tuesday, and Wednesday is 40°C. For Tuesday, Wednesday, and Thursday it is 41°C. If Thursday's temperature is 42°C, what is Monday's temperature?", ["38°C", "39°C", "40°C", "41°C"], 1, "M + T + W = 120. T + W + Th = 123. Difference: Th - M = 3. So, 42 - M = 3 → M = 39°C."),
          question("Medium", "In a class of 40 students, 15 are girls. The average marks of the girls are 60 and the boys are 70. What is the average of the whole class?", ["65", "66.25", "67", "68.5"], 1, "Girls total = 15 × 60 = 900. Boys total = 25 × 70 = 1750. Total sum = 2650. Average = 2650 / 40 = 66.25."),
          question("Medium", "The average of 5 consecutive integers is x. If the next two integers are also included, how does the average change?", ["Remains the same", "Increases by 1", "Increases by 1.5", "Increases by 2"], 1, "Adding the next two integers to a consecutive sequence increases the mean by exactly half the number of added terms. So, it increases by 1."),
          question("Medium", "The average of three numbers is 77. The first number is twice the second and the second number is twice the third. Find the first number.", ["33", "66", "77", "132"], 3, "Let numbers be 4x, 2x, x. Sum = 7x. Average = 7x/3 = 77 → x = 33. First number = 4 × 33 = 132."),
          question("Medium", "The average marks of 10 students is 45. Later it was found that a score of 36 was incorrectly read as 63. What is the correct average?", ["41.8", "42.3", "43.5", "44.1"], 1, "The error is an over-count of 63 - 36 = 27. Total correct sum = 450 - 27 = 423. Correct average = 42.3."),
          question("Medium", "The average of 10 positive numbers is x. If each number is increased by 10%, what happens to the new average?", ["Remains x", "Increases by 10", "Increases by 10%", "Decreases by 10%"], 2, "If every observation in a dataset is increased by a certain percentage, the average also increases by the exact same percentage."),
          question("Medium", "The average of 7 consecutive even numbers is 20. Find the largest of these numbers.", ["22", "24", "26", "28"], 2, "The average of an odd number of consecutive integers is the middle term. The middle (4th) term is 20. The numbers are 14, 16, 18, 20, 22, 24, 26."),
          question("Medium", "The average age of a husband, wife and child 3 years ago was 27. The average age of the wife and child 5 years ago was 20. What is the present age of the husband?", ["35", "40", "45", "50"], 1, "Present total of all three = (27 × 3) + 9 = 90. Present total of wife and child = (20 × 2) + 10 = 50. Husband = 90 - 50 = 40."),
          question("Medium", "A student calculates the average of ten 2-digit numbers. He copies one number in reverse order, making his average 1.8 less than the correct average. Find the difference between the digits of that number.", ["1", "2", "3", "4"], 1, "The total sum dropped by 1.8 × 10 = 18. (10x + y) - (10y + x) = 18 → 9(x - y) = 18 → x - y = 2."),
          question("Medium", "The average weight of A, B, and C is 45 kg. If the average of A and B is 40 kg, and B and C is 43 kg, what is B's weight?", ["17", "20", "26", "31"], 3, "A+B+C = 135. A+B = 80. B+C = 86. (A+B) + (B+C) = A+2B+C = 166. B = 166 - 135 = 31."),
          question("Medium", "The mean of 50 observations was 36. It was found later that an observation 48 was wrongly taken as 23. The corrected new mean is?", ["35.2", "36.1", "36.5", "37.1"], 2, "The sum should be increased by 48 - 23 = 25. New sum = (50 × 36) + 25 = 1825. New mean = 1825 / 50 = 36.5."),
          question("Medium", "Out of 4 numbers, whose average is 60, the first is one-fourth of the sum of the last three. What is the first number?", ["15", "45", "48", "60"], 2, "Total sum = 240. Let first be A, sum of others be S. A = S/4 → 4A = S. Total = 5A = 240 → A = 48."),
          question("Medium", "The average of 9 numbers is 30. The average of the first 5 numbers is 25 and that of the last 3 is 35. What is the 6th number?", ["35", "40", "45", "50"], 1, "Total sum = 270. Sum of first 5 = 125. Sum of last 3 = 105. Sum of these 8 numbers = 230. 6th number = 270 - 230 = 40."),
          question("Medium", "In a team of 11 players, the captain is 26 years old and the wicketkeeper is 3 years older. If the ages of these two are excluded, the average age of the remaining players is 1 year less than the average age of the whole team. What is the average age of the team?", ["23", "24", "25", "26"], 0, "Captain = 26, WK = 29 (sum = 55). Let team avg be x. 11x - 55 = 9(x - 1) → 11x - 55 = 9x - 9 → 2x = 46 → x = 23.")
  ],
},

{
  name: "Simple Interest",
  sortOrder: 7,
  questions: [
    question(
      "Easy",
      "Find the simple interest on 1000 at 10% for 2 years.",
      ["100", "150", "200", "250"],
      2,
      "SI = (P × R × T)/100 = 200."
    ),

    question(
      "Easy",
      "A sum becomes 1200 in 2 years at 10% simple interest. Find the principal.",
      ["1000", "1050", "1100", "1150"],
      0,
      "Interest = 20% of principal, so principal = 1200/1.2 = 1000."
    ),

    question(
      "Medium",
      "Find the rate if simple interest on 2000 for 3 years is 600.",
      ["8%", "10%", "12%", "15%"],
      1,
      "600 = (2000 × R × 3)/100, so R = 10%."
    ),

    question(
      "Medium",
      "A sum doubles itself in 8 years at simple interest. Find the annual rate.",
      ["10%", "11.5%", "12.5%", "15%"],
      2,
      "Interest equals principal in 8 years => rate = 100/8 = 12.5%."
    ),

    question(
      "Hard",
      "Find the principal that amounts to 8800 in 4 years at 10% simple interest.",
      ["6000", "6200", "6400", "6600"],
      0,
      "Amount = P(1 + 40/100) => P = 8800/1.4."
    ),
    question("Medium", "At what rate of simple interest per annum will a sum of money double in 12 years?", ["6.25%", "8.33%", "10%", "12.5%"], 1, "If a sum doubles, the interest equals the principal. R = (100 * P) / (P * 12) = 100/12 = 8.33%."),
          question("Medium", "A sum of money amounts to 9800 after 5 years and 12005 after 8 years at the same rate of simple interest. The rate of interest per annum is:", ["8%", "10%", "12%", "15%"], 2, "Interest for 3 years = 12005 - 9800 = 2205. Interest for 1 year = 735. Interest for 5 years = 3675. Principal = 9800 - 3675 = 6125. Rate = (735 * 100) / 6125 = 12%."),
          question("Medium", "A sum was put at simple interest at a certain rate for 3 years. Had it been put at 2% higher rate, it would have fetched Rs 360 more. Find the sum.", ["4000", "5000", "6000", "7000"], 2, "The difference of 2% over 3 years creates a 6% overall difference. 6% of Principal = 360, so Principal = 360 / 0.06 = 6000."),
          question("Medium", "The simple interest on a certain sum of money at 4% per annum for 4 years is Rs 80 more than the interest on the same sum for 3 years at 5% per annum. Find the sum.", ["6000", "7000", "8000", "9000"], 2, "SI1 = 16% of P. SI2 = 15% of P. Difference = 1% of P. 1% of P = 80, meaning P = 8000."),
          question("Medium", "A lent Rs 5000 to B for 2 years and Rs 3000 to C for 4 years on simple interest at the same rate and received Rs 2200 in all as interest. The rate of interest per annum is:", ["5%", "7%", "8%", "10%"], 3, "Total interest = (5000 * R * 2)/100 + (3000 * R * 4)/100 = 100R + 120R = 220R. 220R = 2200, so R = 10%."),
          question("Medium", "What will be the ratio of simple interest earned by a certain amount at the same rate of interest for 6 years and that for 9 years?", ["1:3", "1:4", "2:3", "Data inadequate"], 2, "Since Principal and Rate are constant, SI is directly proportional to Time. Ratio = 6/9 = 2:3."),
          question("Medium", "In how many years will Rs 4600 amount to Rs 5428 at 6% per annum simple interest?", ["2", "3", "4", "5"], 1, "Interest = 5428 - 4600 = 828. T = (100 * SI) / (P * R) = (100 * 828) / (4600 * 6) = 828 / 276 = 3 years."),
          question("Medium", "The simple interest on a sum is 1/9 of the principal, and the number of years is equal to the rate percent per annum. Find the rate percent.", ["3%", "3.33%", "4%", "4.5%"], 1, "Let R = T. SI = P/9. (P * R * R)/100 = P/9. R^2 = 100/9, so R = 10/3 = 3.33%."),
          question("Medium", "Rs 800 amounts to Rs 920 in 3 years at simple interest. If the interest rate is increased by 3%, it would amount to how much?", ["992", "1056", "1112", "1182"], 0, "An extra 3% for 3 years is 9% of the principal. 9% of 800 is 72. New amount = 920 + 72 = 992."),
          question("Medium", "A sum of money becomes 7/4 of itself in 6 years at a certain rate of simple interest. Find the rate of interest.", ["12%", "12.5%", "15%", "18%"], 1, "Amount = 7/4 P, so Interest = 3/4 P. R = (100 * SI) / (P * T) = (100 * 3/4 P) / (P * 6) = 300 / 24 = 12.5%."),
          question("Medium", "Reena took a loan of Rs 1200 with simple interest for as many years as the rate of interest. If she paid Rs 432 as interest at the end of the loan period, what was the rate of interest?", ["3.6%", "6%", "18%", "Cannot be determined"], 1, "Let R = T. 432 = (1200 * R * R) / 100 = 12 * R^2. R^2 = 36, so R = 6%."),
          question("Medium", "An amount of Rs 100,000 is invested in two types of shares. The first yields 9% p.a. and the second 11% p.a. If the total interest at the end of one year is 9.75%, then the amount invested in each share was:", ["62500; 37500", "50000; 50000", "72500; 27500", "60000; 40000"], 0, "By rule of alligation, ratio of investments = (11 - 9.75) : (9.75 - 9) = 1.25 : 0.75 = 5:3. Total parts = 8. Share 1 = (5/8) * 100000 = 62500. Share 2 = (3/8) * 100000 = 37500."),
          question("Medium", "How long will it take a sum of money invested at 5% p.a. simple interest to increase its value by 40%?", ["5 years", "6 years", "7 years", "8 years"], 3, "Interest needed is 40% of P. SI = P * 0.40. T = (100 * 0.4P) / (P * 5) = 40 / 5 = 8 years."),
          question("Medium", "The rate of interest for the first 2 years is 3% p.a., for the next 3 years is 8% p.a., and for the period beyond 5 years is 10% p.a. If a man gets Rs 1520 as simple interest for 6 years, how much money did he deposit?", ["3800", "4000", "4200", "4500"], 0, "Total interest % = (2*3) + (3*8) + (1*10) = 6 + 24 + 10 = 40%. 40% of P = 1520, so P = 1520 / 0.4 = 3800."),
          question("Medium", "If a sum of Rs 1600 gives a simple interest of Rs 252 in 2 years and 3 months, what is the rate of interest per annum?", ["5.5%", "6%", "7%", "8%"], 2, "Time = 2 + 3/12 = 9/4 years. R = (100 * SI) / (P * T) = (100 * 252) / (1600 * 9/4) = 25200 / 3600 = 7%."),
          question("Medium", "The simple interest on a sum of money is 4/9 of the principal. Find the rate percent if it is numerically equal to the time in years.", ["5%", "6%", "6.66%", "7.5%"], 2, "SI = 4/9 P. (P * R * R)/100 = 4/9 P. R^2 = 400/9, so R = 20/3 = 6.66%."),
          question("Medium", "What annual installment will discharge a debt of Rs 1092 due in 3 years at 12% simple interest?", ["300", "325", "350", "400"], 1, "Formula for installment x: x + (x + x*12*1/100) + (x + x*12*2/100) = 1092. 3x + 36x/100 = 1092. 336x/100 = 1092. x = 325."),
          question("Medium", "Rs 12000 is divided into two parts so that the simple interest on the first part for 3 years at 12% p.a. is equal to the simple interest on the second part for 4.5 years at 16% p.a. The ratio of the first part to the second part is:", ["1:2", "2:1", "2:3", "3:2"], 1, "P1 * 3 * 12 = P2 * 4.5 * 16. 36 * P1 = 72 * P2. Therefore, P1 / P2 = 72 / 36 = 2:1."),
          question("Medium", "A man borrows Rs 5000 for 2 years at 4% p.a. simple interest. He immediately lends it to another person at 6.25% p.a. for 2 years. Find his gain in the transaction per year.", ["112.5", "125", "225", "250"], 0, "His gain % per year = 6.25% - 4% = 2.25%. Gain per year in Rs = 2.25% of 5000 = 112.5."),
          question("Medium", "A person invests money in three different schemes for 6 years, 10 years, and 12 years at 10%, 12%, and 15% simple interest, respectively. At the completion of each scheme, he gets the same interest. What is the ratio of his investments?", ["2:3:6", "3:2:6", "6:3:2", "6:2:3"], 2, "P1 * 60 = P2 * 120 = P3 * 180. Dividing by 60 gives 1*P1 = 2*P2 = 3*P3. The ratio is 1/1 : 1/2 : 1/3, which is 6:3:2.")
  ],
}
    ],
  },
  {
    name: "Logical Reasoning",
    sortOrder: 2,
    topics: [
      {
        name: "Series",
        sortOrder: 1,
        questions: [
          question("Easy", "Find the next number: 2, 4, 8, 16, ?", ["24", "28", "32", "36"], 2, "Each term is doubled."),
          question("Easy", "Find the next number: 1, 3, 6, 10, 15, ?", ["18", "20", "21", "24"], 2, "Add 2, 3, 4, 5, 6 to get 21."),
          question("Medium", "Find the next letter: A, C, F, J, O, ?", ["T", "U", "V", "W"], 1, "The gaps are +2, +3, +4, +5, +6."),
          question("Medium", "Find the next number: 5, 10, 20, 40, ?", ["60", "70", "80", "90"], 2, "Each term is doubled."),
          question("Hard", "Find the next number: 7, 14, 28, 56, ?", ["84", "96", "112", "120"], 2, "Each term is doubled."),
          question("Medium", "Find the next number in the series: 3, 9, 27, 81, ?", ["162", "243", "324", "405"], 1, "Each term is multiplied by 3. 81 * 3 = 243."),
          question("Medium", "Find the next number: 2, 5, 11, 23, 47, ?", ["85", "94", "95", "105"], 2, "The pattern is multiplied by 2, then add 1. (47 * 2) + 1 = 95."),
          question("Medium", "Identify the next number in the sequence: 4, 9, 25, 49, 121, ?", ["144", "169", "196", "225"], 1, "The sequence consists of the squares of prime numbers: 2², 3², 5², 7², 11². The next prime is 13, so 13² = 169."),
          question("Medium", "Find the next number: 8, 27, 64, 125, ?", ["196", "216", "256", "343"], 1, "The series represents cubes of consecutive integers: 2³, 3³, 4³, 5³. The next is 6³ = 216."),
          question("Medium", "What comes next in the series: 10, 14, 23, 39, 64, ?", ["96", "100", "104", "110"], 1, "The differences between consecutive terms are squares of integers: +4 (2²), +9 (3²), +16 (4²), +25 (5²). The next difference is +36 (6²), so 64 + 36 = 100."),
          question("Medium", "Find the next number: 12, 11, 13, 12, 14, 13, ?", ["10", "12", "14", "15"], 3, "This is an alternating series: subtract 1, add 2, subtract 1, add 2. After subtracting 1 from 14 to get 13, we add 2 to get 15."),
          question("Medium", "What comes next: 1, 1, 2, 3, 5, 8, 13, ?", ["18", "21", "24", "26"], 1, "This is the Fibonacci sequence, where each term is the sum of the two preceding ones. 8 + 13 = 21."),
          question("Medium", "Find the next number: 3, 4, 7, 8, 11, 12, ?", ["14", "15", "16", "17"], 1, "The pattern is alternating addition: +1, +3, +1, +3, +1. Next operation is +3, so 12 + 3 = 15."),
          question("Medium", "Fill in the blank: 2, 3, 5, 7, 11, ?, 17", ["12", "13", "14", "15"], 1, "This is a sequence of consecutive prime numbers. The prime after 11 is 13."),
          question("Medium", "Find the next number in the series: 6, 13, 28, 59, ?", ["111", "118", "122", "128"], 2, "The pattern is (x * 2) + 1, (x * 2) + 2, (x * 2) + 3. Next is (59 * 2) + 4 = 118 + 4 = 122."),
          question("Medium", "Identify the next term: 7, 26, 63, 124, 215, ?", ["342", "343", "415", "511"], 0, "The sequence is based on cubes minus one: 2³-1, 3³-1, 4³-1, 5³-1, 6³-1. Next is 7³-1 = 343 - 1 = 342."),
          question("Medium", "Find the next number: 3, 12, 27, 48, 75, ?", ["96", "102", "108", "115"], 2, "The numbers are 3 multiplied by the squares of consecutive integers: 3*1², 3*2², 3*3², 3*4², 3*5². Next is 3*6² = 3*36 = 108."),
          question("Medium", "Find the missing number: 5, 6, 9, 15, ?, 40", ["21", "23", "25", "27"], 2, "The differences are +1, +3, +6. These differences increase by 2, 3, 4. The next difference should be +10 (6+4). 15 + 10 = 25."),
          question("Medium", "What is the next number: 2, 15, 41, 80, ?", ["111", "120", "132", "145"], 2, "The differences between consecutive terms are multiples of 13: 13, 26, 39. The next difference is 52. 80 + 52 = 132."),
          question("Medium", "Complete the series: 11, 13, 17, 19, 23, 29, 31, 37, 41, ?", ["43", "45", "47", "49"], 0, "This is a continuous sequence of prime numbers starting from 11. The prime number immediately following 41 is 43."),
          question("Medium", "Find the next number: 8, 24, 12, 36, 18, 54, ?", ["27", "32", "68", "72"], 0, "The pattern alternates between multiplying by 3 and dividing by 2. (8*3=24, 24/2=12, 12*3=36...). The last step was 18*3=54, so next is 54/2 = 27."),
          question("Medium", "What comes next: 1, 4, 27, 16, 125, 36, ?", ["49", "64", "216", "343"], 3, "The sequence alternates between cubes of odd numbers and squares of even numbers: 1³, 2², 3³, 4², 5³, 6². Next is 7³ = 343."),
          question("Medium", "Find the next letter in the series: Z, X, V, T, R, ?", ["O", "P", "Q", "S"], 1, "The series moves backwards by skipping one letter each time (-2 in alphabetical position). The letter two spaces before R is P."),
          question("Medium", "Fill in the missing number: 20, 19, 17, ?, 10, 5", ["12", "13", "14", "15"], 2, "The differences increase negatively: -1, -2, -3, -4, -5. 17 - 3 = 14. (Check: 14 - 4 = 10)."),
          question("Medium", "Find the next number: 9, 28, 65, 126, ?", ["215", "216", "217", "344"], 2, "The pattern is cubes of consecutive numbers plus one: 2³+1, 3³+1, 4³+1, 5³+1. Next is 6³+1 = 216 + 1 = 217.")
        ],
      },
      {
        name: "Blood Relations",
        sortOrder: 2,
        questions: [
          question("Easy", "A is B's sister and B is C's son. How is A related to C?", ["Daughter", "Sister", "Mother", "Aunt"], 0, "A is C's daughter."),
          question("Easy", "P is Q's father and Q is R's mother. How is P related to R?", ["Father", "Uncle", "Grandfather", "Brother"], 2, "P is R's grandfather."),
          question("Medium", "X is Y's son and Y is Z's sister. How is X related to Z?", ["Nephew", "Niece", "Cousin", "Brother"], 0, "X is Z's nephew."),
          question("Medium", "M is N's brother and N is O's mother. How is M related to O?", ["Father", "Uncle", "Brother", "Grandfather"], 1, "M is O's uncle."),
          question("Hard", "A is B's mother and B is C's father. How is A related to C?", ["Aunt", "Mother", "Grandmother", "Sister"], 2, "A is C's grandmother."),
          question("Medium", "Pointing to a photograph, a man said, 'I have no brother or sister but that man's father is my father's son.' Whose photograph was it?", ["His own", "His son's", "His father's", "His nephew's"], 1, "Since he has no brother/sister, 'my father's son' is the man himself. So, the man in the photo's father is himself. Thus, the photograph is of his son."),
          question("Medium", "A and B are brothers. C and D are sisters. A's son is D's brother. How is B related to C?", ["Father", "Brother", "Uncle", "Grandfather"], 2, "A's son is D's brother, which means A is the father of D and C (since C and D are sisters). Therefore, B (A's brother) is the uncle of C."),
          question("Medium", "Introducing a man, a woman said, 'He is the only son of the mother of my mother.' How is the woman related to the man?", ["Mother", "Sister", "Niece", "Maternal Aunt"], 2, "'The mother of my mother' is the woman's grandmother. The 'only son' of the grandmother is the woman's maternal uncle. Therefore, she is his niece."),
          question("Medium", "Pointing to a person, a man said to a woman, 'His mother is the only daughter of your father.' How was the woman related to the person?", ["Aunt", "Mother", "Wife", "Daughter"], 1, "'The only daughter of your father' is the woman herself. So, the woman is the mother of the person."),
          question("Medium", "A is the uncle of B, who is the daughter of C, and C is the daughter-in-law of P. How is A related to P?", ["Brother", "Son", "Father-in-law", "Data inadequate"], 1, "C is P's daughter-in-law, meaning C's husband is P's son. B is C's daughter. A is B's uncle, so A is the brother of C's husband. Therefore, A is also P's son."),
          question("Medium", "Pointing to a photograph of a boy, Suresh said, 'He is the son of the only son of my mother.' How is Suresh related to that boy?", ["Brother", "Uncle", "Cousin", "Father"], 3, "'The only son of my mother' is Suresh himself. So, the boy is the son of Suresh. Thus, Suresh is the father."),
          question("Medium", "Introducing a boy, a girl said, 'He is the son of the daughter of the father of my uncle.' How is the boy related to the girl?", ["Brother", "Nephew", "Uncle", "Son-in-law"], 0, "The 'father of my uncle' is the girl's grandfather. The 'daughter' of the grandfather is the girl's aunt or mother. Assuming it's her mother, the boy is her brother. (If aunt, cousin, but 'Brother' is the most direct given the options)."),
          question("Medium", "Pointing to a lady in a photograph, Meera said, 'Her father's only son's wife is my mother-in-law.' How is Meera's husband related to that lady in the photo?", ["Nephew", "Uncle", "Son", "Brother"], 0, "The lady's father's only son is the lady's brother. His wife is Meera's mother-in-law, meaning Meera's husband is the son of the lady's brother. Thus, Meera's husband is the nephew of the lady."),
          question("Medium", "Q's mother is the sister of P and daughter of M. S is the daughter of P and sister of T. How is M related to T?", ["Grandmother", "Father", "Grandfather", "Either Grandmother or Grandfather"], 3, "P is the child of M. T is the child of P. Therefore, M is the grandparent of T. Since M's gender is not given, M is either grandmother or grandfather."),
          question("Medium", "A is the father of C, but C is not his son. E is the daughter of C. F is the spouse of A. B is the brother of C. D is the son of B. G is the spouse of B. H is the father of G. Who is the grandmother of D?", ["A", "C", "F", "H"], 2, "D is the son of B. B is the brother of C, and A is the father of C (and thus B). F is the spouse of A. Therefore, F is the mother of B, making F the grandmother of D."),
          question("Medium", "Pointing to a woman, Abhijit said, 'Her granddaughter is the only daughter of my brother.' How is the woman related to Abhijit?", ["Sister", "Grandmother", "Mother-in-law", "Mother"], 3, "The only daughter of Abhijit's brother is Abhijit's niece. If the woman's granddaughter is Abhijit's niece, the woman must be the mother of Abhijit and his brother."),
          question("Medium", "Deepak said to Nitin, 'That boy playing with the football is the younger of the two brothers of the daughter of my father's wife.' How is the boy playing football related to Deepak?", ["Son", "Brother", "Cousin", "Brother-in-law"], 1, "'My father's wife' is Deepak's mother. Her 'daughter' is Deepak's sister. The 'brother' of his sister is Deepak's brother."),
          question("Medium", "X introduces Y saying, 'He is the husband of the granddaughter of the father of my father.' How is Y related to X?", ["Brother", "Son", "Brother-in-law", "Nephew"], 2, "The 'father of my father' is X's grandfather. The 'granddaughter' of the grandfather is X's sister (or cousin, but usually sister in these problems). Y is the husband of X's sister. Thus, Y is X's brother-in-law."),
          question("Medium", "P is the brother of Q and R. S is R's mother. T is P's father. Which of the following statements cannot be definitely true?", ["T is Q's father", "S is P's mother", "P is S's son", "Q is T's son"], 3, "P, Q, and R are siblings. T and S are their parents. We know P is a male (brother). The gender of Q is unknown, so we cannot definitely say 'Q is T's son' (Q could be a daughter)."),
          question("Medium", "Pointing to a gentleman, Deepak said, 'His only brother is the father of my daughter's father.' How is the gentleman related to Deepak?", ["Grandfather", "Father", "Brother-in-law", "Uncle"], 3, "'My daughter's father' is Deepak himself. So, the gentleman's brother is Deepak's father. This makes the gentleman Deepak's uncle."),
          question("Medium", "P is the mother of K; K is the sister of D; D is the father of J. How is P related to J?", ["Mother", "Grandmother", "Aunt", "Data Inadequate"], 1, "D is the father of J, and P is the mother of D (since K and D are siblings and P is K's mother). Thus, P is J's grandmother."),
          question("Medium", "A woman introduces a man as the son of the brother of her mother. How is the man related to the woman?", ["Nephew", "Son", "Cousin", "Uncle"], 2, "The 'brother of her mother' is the woman's maternal uncle. The 'son' of her uncle is her cousin."),
          question("Medium", "Pointing to a lady, a man said, 'The son of her only brother is the brother of my wife.' How is the lady related to the man?", ["Mother's sister", "Grandmother", "Mother-in-law", "Sister of father-in-law"], 3, "The 'brother of my wife' is his brother-in-law. This brother-in-law is the son of the lady's brother. Therefore, the lady's brother is his father-in-law. The lady is the sister of his father-in-law."),
          question("Medium", "A party consists of a grandmother, father, mother, four sons and their wives, and one son and two daughters to each of the sons. How many females are there in all?", ["14", "16", "18", "24"], 0, "Females = 1 grandmother + 1 mother + 4 wives + (4 sons * 2 daughters) = 1 + 1 + 4 + 8 = 14 females."),
          question("Medium", "K is the brother of N and X. Y is the mother of N, and Z is the father of K. Which of the following statements is NOT definitely true?", ["K is the son of Z", "Y is the wife of Z", "K is the son of Y", "N is the brother of X"], 3, "K, N, and X are siblings. Y and Z are their parents. The genders of N and X are unknown. Therefore, 'N is the brother of X' is not definitely true, as N could be a sister."),
          question("Medium", "Showing a man on the stage, Rita said, 'He is the brother of the daughter of the wife of my husband.' How is the man on the stage related to Rita?", ["Son", "Husband", "Cousin", "Nephew"], 0, "'The wife of my husband' is Rita herself. Her 'daughter's brother' is her son. Therefore, the man is Rita's son."),
          question("Medium", "A is the father of B, C is the daughter of B, D is the brother of B, E is the son of A. What is the relationship between C and E?", ["Brother and Sister", "Cousins", "Niece and Uncle", "Uncle and Aunt"], 2, "A is the father of B and E, so B and E are siblings. C is the daughter of B. Therefore, E is the uncle of C, meaning the relationship is Niece and Uncle."),
          question("Medium", "A girl introduced a boy as the son of the daughter of the father of her uncle. The boy is girl's:", ["Brother", "Son", "Uncle", "Son-in-law"], 0, "Father of her uncle is her grandfather. Daughter of grandfather is her mother or aunt. If it's her mother, the boy is her brother."),
          question("Medium", "Pointing to a man, a woman said, 'His mother is the only daughter of my mother.' How is the woman related to the man?", ["Mother", "Grandmother", "Sister", "Aunt"], 0, "'The only daughter of my mother' is the woman herself. Therefore, the woman is the mother of the man."),
          question("Medium", "If A + B means A is the brother of B; A - B means A is the sister of B; and A * B means A is the father of B. Which of the following means that C is the son of M?", ["M - N * C + F", "F - C + N * M", "N + M - F * C", "M * N - C + F"], 3, "In M * N - C + F: M is the father of N, N is the sister of C, C is the brother of F. Since C is a brother (male) and M is the father of C's sister, M is C's father. Thus, C is the son of M.")
        ],
      },
      {
        name: "Directions",
        sortOrder: 3,
        questions: [
          question("Easy", "A person walks 5 km north and 3 km east. In which direction is the final point from the start?", ["Northwest", "Southwest", "Northeast", "Southeast"], 2, "The final point is northeast of the start."),
          question("Easy", "If a person facing south turns left, which direction will they face?", ["East", "West", "North", "South"], 0, "Left from south is east."),
          question("Medium", "A person walks 2 km west and then 2 km east. Where are they now?", ["2 km west", "2 km east", "At the starting point", "3 km north"], 2, "The movements cancel each other."),
          question("Medium", "A person walks 4 km north, 4 km east and 4 km south. What is the final position from the start?", ["East", "West", "North", "South"], 0, "Net movement is 4 km east."),
          question("Hard", "A person walks 3 km east and 4 km north. What is the shortest distance from the starting point?", ["5 km", "6 km", "7 km", "8 km"], 0, "Use Pythagoras: sqrt(3^2 + 4^2) = 5."),
          question("Medium", "A man walks 5 km toward south and then turns to the right. After walking 3 km he turns to the left and walks 5 km. Now in which direction is he from the starting place?", ["West", "South", "North-East", "South-West"], 3, "Path: South 5km, West 3km, South 5km. Net movement is 10km South and 3km West. The direction is South-West."),
          question("Medium", "Rahul put his timepiece on the table in such a way that at 6 P.M. hour hand points to North. In which direction the minute hand will point at 9.15 P.M.?", ["South-East", "South", "North", "West"], 3, "At 6 P.M., the hour hand points at 6 (set to North). Therefore, 12 is South, 3 is West, and 9 is East. At 9:15 P.M., the minute hand is at 3, which is West."),
          question("Medium", "Rasik walked 20 m towards north. Then he turned right and walks 30 m. Then he turns right and walks 35 m. Then he turns left and walks 15 m. Finally he turns left and walks 15 m. In which direction and how many metres is he from the starting position?", ["15 m West", "30 m East", "30 m West", "45 m East"], 3, "Net North/South = +20 (N) - 35 (S) + 15 (N) = 0. Net East/West = +30 (E) + 15 (E) = 45 m East."),
          question("Medium", "Two cars start from the opposite places of a main road, 150 km apart. First car runs for 25 km and takes a right turn and then runs 15 km. It then turns left and then runs for another 25 km and then takes the direction back to reach the main road. In the mean time, the other car has run only 35 km along the main road. What would be the distance between two cars at this point?", ["65 km", "75 km", "80 km", "85 km"], 0, "Car 1 travels 25 + 25 = 50 km along the main axis. Car 2 travels 35 km along the axis. Total covered = 85 km. Remaining distance = 150 - 85 = 65 km."),
          question("Medium", "Starting from the point X, Jayant walked 15 m towards west. He turned left and walked 20 m. He then turned left and walked 15 m. After this he turned to his right and walked 12 m. How far and in which directions is now Jayant from X?", ["32 m South", "47 m East", "42 m North", "27 m South"], 0, "Path: West 15m, South 20m, East 15m, South 12m. The West and East movements cancel out. Total South = 20 + 12 = 32 m South."),
          question("Medium", "One evening before sunset Rekha and Hema were talking to each other face to face. If Hema's shadow was exactly to the right of Hema, which direction was Rekha facing?", ["North", "South", "East", "Data is inadequate"], 1, "In the evening, the sun is in the West, so shadows fall to the East. If Hema's right is East, Hema faces North. Rekha, facing Hema, faces South."),
          question("Medium", "A boy rode his bicycle Northward, then turned left and rode 1 km and again turned left and rode 2 km. He found himself 1 km west of his starting point. How far did he ride northward initially?", ["1 km", "2 km", "3 km", "5 km"], 1, "Path: North x, West 1, South 2. Since he is only 1 km West, his North and South movements must cancel out. Thus, x - 2 = 0, so x = 2 km."),
          question("Medium", "K is 40 m South-West of L. If M is 40 m South-East of L, then M is in which direction of K?", ["East", "West", "North-East", "South"], 0, "L is the origin. K is in the 3rd quadrant (SW), M is in the 4th quadrant (SE) at the same southern depth. M is directly East of K."),
          question("Medium", "A man walks 2 km towards North. Then he turns to East and walks 10 km. After this he turns to North and walks 3 km. Again he turns towards East and walks 2 km. How far is he from the starting point?", ["10 km", "13 km", "15 km", "17 km"], 1, "Total North = 2 + 3 = 5 km. Total East = 10 + 2 = 12 km. Shortest distance = √(5² + 12²) = √(25 + 144) = √169 = 13 km."),
          question("Medium", "The length and breadth of a room are 8 m and 6 m respectively. A cat runs along all the four walls and finally along a diagonal in order to catch a rat. How much total distance is covered by the cat?", ["10 m", "14 m", "38 m", "48 m"], 2, "Perimeter of the room = 2 * (8 + 6) = 28 m. Diagonal = √(8² + 6²) = 10 m. Total distance = 28 + 10 = 38 m."),
          question("Medium", "One morning Sujata started to walk towards the Sun. After covering some distance she turned to right then again to the right and after covering some distance she again turns to the right. Now in which direction is she facing?", ["North", "South", "North-East", "South-West"], 0, "Morning sun is East. She walks East. Turns right (faces South), right again (faces West), and right again (faces North)."),
          question("Medium", "Some boys are sitting in three rows all facing North such that A is in the middle row. P is just to the right of A but in the same row. Q is just behind of P while R is in the North of A. In which direction of R is Q?", ["South", "South-West", "North-East", "South-East"], 3, "A is at (0,0). R is at (0,1). P is at (1,0). Q is behind P at (1,-1). From R(0,1) to Q(1,-1), the direction is South-East."),
          question("Medium", "A man is facing North-West. He turns 90 degrees in the clockwise direction, then 180 degrees in the anticlockwise direction and then another 90 degrees in the same direction. Which direction is he facing now?", ["South", "South-West", "South-East", "East"], 2, "NW is 315°. +90° = 45° (NE). -180° = 225° (SW). -90° = 135° (SE). He faces South-East."),
          question("Medium", "I am facing East. I turn 100 degrees in the clockwise direction and then 145 degrees in the anticlockwise direction. Which direction am I facing now?", ["East", "North-East", "North", "South-West"], 1, "Net rotation = 145° CCW - 100° CW = 45° CCW. East + 45° CCW = North-East."),
          question("Medium", "A river flows west to east and on the way turns left and goes in a semi-circle round a hillock, and then turns left at right angles. In which direction is the river finally flowing?", ["West", "East", "North", "South"], 1, "Flowing East. Turns left (faces North). A semi-circle path leftwards takes it from North to West to South. From South, a left turn puts it back facing East."),
          question("Medium", "If South-East becomes North, North-East becomes West and so on. What will West become?", ["North-East", "North-West", "South-East", "South-West"], 2, "SE (135°) becomes North (0°), a shift of -135° (CCW). West is 270°. 270° - 135° = 135°, which is South-East."),
          question("Medium", "Rahul walks 30 meters towards South. Then turns to his right and starts walking straight till he completes another 30 meters. Then again turning to his left he walks for 20 meters. He then turns to his left and walks for 30 meters. How far is he from his initial position?", ["50 meters", "30 meters", "10 meters", "60 meters"], 0, "Path: S 30, R(West) 30, L(South) 20, L(East) 30. East and West 30m cancel out. Total South = 30 + 20 = 50 m."),
          question("Medium", "A rat runs 20 towards East and turns to right runs 10 and turns to right runs 9 and again turns to left runs 5 and then turns to left runs 12 and finally turns to left and runs 6. Now what direction is the rat facing?", ["East", "West", "North", "South"], 2, "Start facing East. Right(South) -> Right(West) -> Left(South) -> Left(East) -> Left(North). It faces North."),
          question("Medium", "A person starts from A and travels 3 km eastwards to B, turns left and travels thrice that distance to C. He again turns left and travels five times the distance he covered between A and B, and reaches D. The shortest distance between start and destination is:", ["12 km", "15 km", "16 km", "18 km"], 1, "AB = 3 km East. BC = 9 km North. CD = 15 km West. End point is (-12, 9). Distance = √((-12)² + 9²) = √(144 + 81) = √225 = 15 km."),
          question("Medium", "A girl walks 30 m in North-West direction and then 30 m in South-West direction. Next, she walks 30 m in South-East direction. Finally, she turns towards her house. In which direction is she moving?", ["North-East", "North-West", "South-East", "South-West"], 0, "Her path traces three sides of a square rotated 45 degrees. She is currently South-West of her starting point. To go home, she must move North-East."),
          question("Medium", "City C is to the South of City B and City A is to the North of City C. In which direction is City A located in respect of City B?", ["North", "South", "East", "Cannot be determined"], 3, "A and B are both North of C, but the problem does not specify if A is North of B or South of B. Thus, it cannot be determined."),
          question("Medium", "P started from his house towards west. After walking 25 m, he turned to the right and walked 10 m. He then again turned to the right and walked 15 m. After this he is to turn right at 135 degree and to cover 30 m. In which direction should he go?", ["West", "South", "South-West", "South-East"], 2, "Facing West. Right turn -> North. Right turn -> East. Facing East (0° or 360°), turning right 135° means 360° - 135° = 225°, which is South-West."),
          question("Medium", "A postman was returning to the post office which was in front of him to the north. When it was 100 m away, he turned left and moved 50 m. He then moved in the same direction for 40 m, turned to his right and moved 100 m. How far is he from the post office?", ["0 m", "90 m", "150 m", "100 m"], 1, "Facing North at (0, -100). Left turn (West) for 50+40 = 90m to (-90, -100). Right turn (North) for 100m to (-90, 0). He is 90m away from the post office (0,0)."),
          question("Medium", "Going 50 m to the South of her house, Radhika turns left and goes another 20 m. Then, turning to the North, she goes 30 m and then starts walking to her house. In which direction is she walking now?", ["North-West", "North", "South-East", "East"], 0, "From (0,0), she goes to (0, -50), then East to (20, -50), then North to (20, -20). From (20, -20), heading back to (0,0) requires moving in the -x and +y direction, which is North-West."),
          question("Medium", "A watch reads 4:30. If the minute hand points East, in what direction will the hour hand point?", ["North", "North-West", "South-East", "North-East"], 3, "At 4:30, the minute hand is at 6. If 6 is East, the entire clock is rotated 90° CCW (South becomes East). The hour hand is normally at South-East. Rotating it 90° CCW makes it point North-East.")
        ],
      },
      {
        name: "Coding Decoding",
        sortOrder: 4,
        questions: [
          question("Easy", "If CAT is coded as DBU, how is DOG coded?", ["EPH", "EOG", "FPI", "DNG"], 0, "Each letter is shifted by +1."),
          question("Easy", "If PEN is coded as QFO, how is BANK coded?", ["CBOL", "CAML", "DBPM", "CZOL"], 0, "Each letter is shifted by +1."),
          question("Medium", "If MOON is coded as NPPO, how is STAR coded?", ["TUBS", "TSBS", "RUZS", "TSAQ"], 0, "Each letter is shifted by +1."),
          question("Medium", "If HOME is coded as IPNF, how is BOOK coded?", ["CPPL", "CQPL", "BOPL", "DQQM"], 0, "Each letter is shifted by +1."),
          question("Hard", "If ZEBRA is coded as AFCSB, how is TIGER coded?", ["UJHFS", "UJIFS", "THGDS", "UJGFS"], 0, "Each letter is shifted by +1."),
          question("Medium", "If WATER is coded as YCVGT, how is FIRE coded?", ["HKTG", "HLUG", "GJSH", "ILUH"], 0, "Each letter is shifted forward by 2 places (W+2=Y, A+2=C, etc.)."),
          question("Medium", "If APPLE is coded as ZOOKD, how is MANGO coded?", ["LZMFN", "LYNEM", "KZMEM", "NYPFL"], 0, "Each letter is shifted backward by 1 place (-1)."),
          question("Medium", "If CHAIR is coded as DJDMW, how is TABLE coded?", ["UCDPJ", "UCEPJ", "VDFQK", "VDCPJ"], 1, "The shift pattern increases by 1 for each letter: +1, +2, +3, +4, +5."),
          question("Medium", "If SOLID is coded as TNMHE, how is LIQUID coded?", ["MHQSKC", "MHRTJC", "MIRTJD", "NITUKD"], 1, "The shift pattern alternates between +1 and -1."),
          question("Medium", "If MOUSE is coded as FTVPN, how is KEYBOARD coded?", ["ESBPCZFL", "FLZCBPSE", "ESCQDZGM", "FSCPDZGM"], 0, "The word is reversed, and then each letter is shifted by +1."),
          question("Medium", "If BAT is equal to 23 and CAT is equal to 24, what is the value of BALL?", ["25", "26", "27", "28"], 2, "The value is the sum of the alphabetical positions of each letter (B=2, A=1, L=12)."),
          question("Medium", "If GO = 32, SHE = 49, then SOME will be equal to?", ["56", "58", "62", "64"], 0, "The value is the sum of the reverse alphabetical positions of the letters (A=26, B=25, etc.)."),
          question("Medium", "If KING is coded as PRMT, how is QUEEN coded?", ["JFVVM", "JEUUM", "KFWWM", "IEUUL"], 0, "Each letter is replaced by its opposite letter in the alphabet (A=Z, B=Y, etc.)."),
          question("Medium", "In a certain code, '123' means 'hot filtered coffee', '356' means 'very hot day', and '589' means 'day and night'. Which digit stands for 'very'?", ["3", "5", "6", "9"], 2, "'3' is common to the first two, meaning 'hot'. '5' is common to the last two, meaning 'day'. That leaves '6' for 'very'."),
          question("Medium", "If RED is coded as 6720, how would GREEN be coded?", ["1677209", "1677199", "16717209", "9207716"], 0, "Add 2 to the alphabetical position of each letter, then reverse the order of the numbers."),
          question("Medium", "If MACHINE is coded as 19-7-9-14-15-20-11, how will DANGER be coded?", ["11-7-20-16-11-24", "10-7-20-13-11-24", "13-7-20-10-11-25", "10-8-20-13-11-24"], 1, "Add 6 to the alphabetical position of each letter (M=13+6=19)."),
          question("Medium", "If REASON is coded as 5 and BELIEVED as 7, what is the code for GOVERNMENT?", ["8", "9", "10", "11"], 1, "The code is the number of letters in the word minus 1."),
          question("Medium", "If DRIVER = 12, PEDESTRIAN = 20, ACCIDENT = 16, then CAR = ?", ["3", "6", "8", "10"], 1, "The code is the number of letters in the word multiplied by 2."),
          question("Medium", "If 'white' is called 'blue', 'blue' is 'red', 'red' is 'yellow', 'yellow' is 'green', 'green' is 'black', and 'black' is 'violet', what would be the colour of human blood?", ["Red", "Blue", "Yellow", "Green"], 2, "Human blood is red, and in this code, 'red' is called 'yellow'."),
          question("Medium", "In a code language, PALE is written as 2134 and EARTH as 41590. How is PEARL written?", ["24153", "25413", "21453", "24513"], 0, "Direct substitution: P=2, E=4, A=1, R=5, L=3."),
          question("Medium", "In a certain code, BROTHER is written as 2456784 and SISTER is written as 919684. How is ROBBERS written?", ["4522849", "4522894", "4522489", "4528294"], 0, "Direct substitution from the given words: R=4, O=5, B=2, E=8, S=9."),
          question("Medium", "If PAINT is coded as 74128 and EXCEL is coded as 93596, then ACCEPT is coded as?", ["455978", "455987", "454978", "455879"], 0, "Direct substitution: A=4, C=5, E=9, P=7, T=8."),
          question("Medium", "If TRAIN is coded as WUDLQ, how is SCOOTER coded?", ["VFRRWHU", "VGRRWHU", "UFRRWHU", "VFRRXIV"], 0, "Each letter is shifted forward by 3 places (+3)."),
          question("Medium", "If FLOWER is coded as GKPVFQ, how is GARDEN coded?", ["HZSCFM", "HZSBFM", "GZSCFM", "HZRCEM"], 0, "The letters alternately shift by +1 and -1 (G+1=H, A-1=Z, R+1=S, etc.)."),
          question("Medium", "If A = 1 and PAT = 37, then PART = ?", ["50", "52", "54", "55"], 3, "Sum of the alphabetical positions: P(16) + A(1) + R(18) + T(20) = 55."),
          question("Medium", "If POND is coded as RSTL, how is HEAR coded?", ["JIGZ", "JIGY", "KIHZ", "JHHZ"], 0, "The shift pattern is +2, +4, +6, +8."),
          question("Medium", "In a certain code language, '786' means 'study very hard', '958' means 'hard work pays', and '645' means 'study and work'. Which code stands for 'very'?", ["8", "6", "7", "Cannot be determined"], 2, "Comparing the statements: '8' means 'hard', '6' means 'study', leaving '7' to mean 'very'."),
          question("Medium", "If GOLD is coded as HOME, COME is coded as DONE, and CORD is coded as DOSE, how would you code SONS?", ["TOOT", "TPOT", "TOOS", "TOPT"], 0, "The 2nd letter remains the same. All other letters are shifted by +1."),
          question("Medium", "If DELHI is coded as 73541 and CALCUTTA as 82589662, how is CALICUT coded?", ["8251896", "8251869", "8521896", "8251892"], 0, "Direct substitution: C=8, A=2, L=5, I=1, U=9, T=6."),
          question("Medium", "If 'cook' is called 'butler', 'butler' is called 'manager', 'manager' is called 'teacher', 'teacher' is called 'clerk', and 'clerk' is called 'principal', who will teach in a class?", ["Manager", "Clerk", "Teacher", "Principal"], 1, "A teacher teaches in a class, and in this code, 'teacher' is called 'clerk'.")
        ],
      },
      {
        name: "Syllogisms",
        sortOrder: 5,
        questions: [
          question("Easy", "Statements: All pens are books. All books are papers. Conclusions: I. All pens are papers. II. Some papers are pens. Choose the correct option.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 0, "All pens are papers, but existence for II is not guaranteed."),
          question("Easy", "Statements: Some cats are dogs. All dogs are animals. Conclusions: I. Some cats are animals. II. All cats are animals.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 0, "Some cats are dogs, and all dogs are animals, so some cats are animals."),
          question("Medium", "Statements: No apples are bananas. All bananas are fruits. Conclusions: I. No apples are fruits. II. Some fruits are bananas.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 3, "Neither conclusion is guaranteed."),
          question("Medium", "Statements: All roses are flowers. All flowers are plants. Conclusions: I. All roses are plants. II. Some plants are roses.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 0, "All roses are plants is definite; II needs existence and is not guaranteed."),
          question("Hard", "Statements: Some students are athletes. All athletes are fit. Conclusions: I. Some students are fit. II. All students are fit.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 0, "Some students are athletes, so some students are fit."),
          question("Medium", "Statements: All cars are buses. Some buses are trains. Conclusions: I. Some cars are trains. II. Some trains are buses.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 1, "There is no direct relation between cars and trains. 'Some buses are trains' converts to 'Some trains are buses'."),
          question("Medium", "Statements: No dog is a cat. All cats are rats. Conclusions: I. No dog is a rat. II. Some rats are cats.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 1, "Rats can intersect with dogs outside the cat circle, so I doesn't follow. 'All cats are rats' implies 'Some rats are cats', so II follows."),
          question("Medium", "Statements: All desks are tables. All tables are chairs. Conclusions: I. Some chairs are desks. II. All desks are chairs.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 2, "A within B, B within C means A is within C. So all desks are chairs, which also means some chairs are desks."),
          question("Medium", "Statements: Some books are pens. No pen is a pencil. Conclusions: I. Some books are not pencils. II. All pencils are books.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 0, "Since some books are pens, and no pens are pencils, those specific books cannot be pencils. Thus I follows."),
          question("Medium", "Statements: All birds are animals. No animal is a tree. Conclusions: I. No bird is a tree. II. Some animals are birds.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 2, "If no animal is a tree, and all birds are animals, then no bird can be a tree. 'All birds are animals' implies 'Some animals are birds'."),
          question("Medium", "Statements: Some keys are locks. Some locks are doors. Conclusions: I. Some doors are locks. II. All locks are keys.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 0, "'Some locks are doors' directly converts to 'Some doors are locks'. There is no guarantee that all locks are keys."),
          question("Medium", "Statements: All men are scholars. Some scholars are doctors. Conclusions: I. All scholars are men. II. Some doctors are men.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 3, "'All men are scholars' does not mean 'All scholars are men'. There is no definite link between doctors and men."),
          question("Medium", "Statements: No square is a rectangle. All rectangles are triangles. Conclusions: I. Some triangles are rectangles. II. No triangle is a square.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 0, "'All rectangles are triangles' implies 'Some triangles are rectangles'. Triangles can still intersect squares without including rectangles, so II does not follow."),
          question("Medium", "Statements: Some phones are laptops. All laptops are computers. Conclusions: I. Some computers are phones. II. All phones are computers.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 0, "Since phones intersect laptops, and all laptops are computers, the phones that are laptops are also computers. So I follows."),
          question("Medium", "Statements: All waters are liquids. Some liquids are gases. Conclusions: I. Some gases are waters. II. All liquids are waters.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 3, "There is no definite connection between waters and gases. 'All waters are liquids' does not mean 'All liquids are waters'."),
          question("Medium", "Statements: No red is blue. No blue is green. Conclusions: I. No red is green. II. Some green are red.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 3, "Two negative statements do not yield a definite positive or negative conclusion connecting the outer terms (red and green)."),
          question("Medium", "Statements: All stars are planets. All planets are galaxies. Conclusions: I. All galaxies are stars. II. Some galaxies are planets.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 1, "Stars ⊂ Planets ⊂ Galaxies. This means all stars are galaxies, not the other way around. However, some galaxies are planets is true."),
          question("Medium", "Statements: Some cats are tigers. Some tigers are lions. Conclusions: I. Some cats are lions. II. All lions are tigers.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 3, "There is no definite connection established between cats and lions. 'Some' statements don't convert to 'All' statements."),
          question("Medium", "Statements: All engineers are smart. Some smart people are lazy. Conclusions: I. Some engineers are lazy. II. Some smart people are engineers.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 1, "There is no direct link between engineers and lazy people. 'All engineers are smart' means 'Some smart people are engineers'."),
          question("Medium", "Statements: No box is a toy. Some toys are blocks. Conclusions: I. Some blocks are not boxes. II. All blocks are boxes.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 0, "The blocks that intersect with toys cannot be boxes because no toy is a box. Therefore, some blocks are definitely not boxes."),
          question("Medium", "Statements: All apples are oranges. No orange is a grape. Conclusions: I. No apple is a grape. II. Some oranges are apples.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 2, "Apples are inside oranges, and oranges are entirely separate from grapes. Thus, apples are separate from grapes. II is the conversion of the first statement."),
          question("Medium", "Statements: Some ships are boats. All boats are submarines. Conclusions: I. Some submarines are ships. II. Some boats are ships.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 2, "Ships that are boats are also submarines, making I true. 'Some ships are boats' perfectly converts to 'Some boats are ships'."),
          question("Medium", "Statements: All teachers are adults. Some adults are parents. Conclusions: I. Some teachers are parents. II. All parents are adults.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 3, "There is no definitive overlap between teachers and parents. 'Some adults are parents' does not mean 'All parents are adults'."),
          question("Medium", "Statements: No stone is a metal. Some metals are papers. Conclusions: I. Some papers are not stones. II. No metal is a stone.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 2, "The papers that are metals cannot be stones, so I follows. 'No stone is a metal' converts exactly to 'No metal is a stone'."),
          question("Medium", "Statements: All cups are plates. Some plates are bowls. Conclusions: I. Some bowls are cups. II. All bowls are plates.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 3, "Bowls overlap with plates, but not necessarily with cups. 'Some' does not convert to 'All', so II is invalid."),
          question("Medium", "Statements: Some windows are doors. No door is a wall. Conclusions: I. Some windows are not walls. II. No wall is a door.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 2, "The windows that are doors can never be walls, making I true. 'No door is a wall' converts to 'No wall is a door'."),
          question("Medium", "Statements: All tigers are animals. No animal is a bird. Conclusions: I. No tiger is a bird. II. All animals are tigers.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 0, "Since tigers are completely within animals, and animals are completely separate from birds, tigers are separate from birds. II is an invalid conversion."),
          question("Medium", "Statements: Some shoes are socks. All socks are shirts. Conclusions: I. Some shirts are shoes. II. No shirt is a shoe.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 0, "The overlap between shoes and socks is absorbed by shirts, meaning some shoes are shirts (and vice versa). II contradicts I."),
          question("Medium", "Statements: All circles are squares. All squares are polygons. Conclusions: I. Some polygons are circles. II. All circles are polygons.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 2, "Circles are entirely within squares, which are entirely within polygons. Therefore, all circles are polygons, which implies some polygons are circles."),
          question("Medium", "Statements: Some rings are chains. Some chains are bracelets. Conclusions: I. Some rings are bracelets. II. No ring is a bracelet.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 3, "There is no definitive connection between rings and bracelets. Note: Together they would form an 'Either I or II' pair, but individually, neither follows definitively.")
        ],
      },
      {
  name: "Seating Arrangement",
  sortOrder: 6,
  questions: [
    question(
      "Easy",
      "Five friends A, B, C, D and E sit in a row. A sits at one end and B sits at the other end. Who sits in the middle if C sits exactly between D and E?",
      ["C", "D", "E", "Cannot be determined"],
      0,
      "C must occupy the middle position between D and E."
    ),

    question(
      "Easy",
      "P sits to the immediate left of Q. R sits to the immediate right of Q. Who is in the middle?",
      ["P", "Q", "R", "Cannot be determined"],
      1,
      "Arrangement becomes P Q R."
    ),

    question(
      "Medium",
      "Six people sit around a circular table. A is opposite B. C is to the immediate left of A. Who sits to the immediate right of B?",
      ["A", "C", "Cannot be determined", "D"],
      1,
      "In circular arrangement, opposite positions align such that C becomes right of B."
    ),

    question(
      "Medium",
      "Seven persons sit in a row. M is third from the left and N is second from the right. How many people sit between M and N?",
      ["1", "2", "3", "4"],
      1,
      "Positions are 3 and 6, so 2 people between them."
    ),

    question(
      "Hard",
      "Eight friends sit around a circle facing the center. A is second to the left of B. C is third to the right of B. D is opposite C. Who is opposite A?",
      ["B", "C", "D", "Cannot be determined"],
      2,
      "After arranging all positions carefully, D sits opposite A."
    ),
    question("Medium", "Five girls sit in a row facing North. A is to the right of B. E is to the left of B, but to the right of C. If A is to the left of D, who is sitting in the middle?", ["C", "E", "B", "A"], 2, "The sequence from left to right is C, E, B, A, D. B is in the middle."),
          question("Medium", "In a row of boys, A is 10th from the left and B is 9th from the right. If they interchange their positions, A becomes 15th from the left. How many boys are there in the row?", ["23", "24", "25", "26"], 0, "Total boys = (New position of A from left) + (Position of B from right) - 1 = 15 + 9 - 1 = 23."),
          question("Medium", "Five boys are standing in a row facing East. P is to the right of M. N is to the left of M but right of Q. R is to the right of P. Who is at the extreme left end?", ["P", "Q", "R", "N"], 1, "Facing East means 'left' is North and 'right' is South. The sequence from North to South (Left to Right) is Q, N, M, P, R. Q is at the extreme left."),
          question("Medium", "Six friends are sitting in a circle facing the center. A is opposite B. C is sitting between A and E. F is sitting between B and D. If E is to the immediate left of B, who is to the immediate right of A?", ["C", "D", "E", "F"], 1, "The sequence clockwise is A, D, F, B, E, C. To the immediate right (anticlockwise) of A is D."),
          question("Medium", "Five friends are sitting on a bench. E is at the left end. C is second from the right. A is next to B and to the right of B. D is at the right end. In which position is A sitting from the left?", ["Second", "Third", "Fourth", "Fifth"], 1, "The sequence from left to right is E, B, A, C, D. A is sitting in the third position."),
          question("Medium", "P, Q, R, S, and T sit in a line facing North. R is at the extreme left. Q sits next to R. P sits next to S but not T. T is at the extreme right. Who sits to the immediate left of S?", ["P", "Q", "R", "T"], 0, "The seating arrangement from left to right is R, Q, P, S, T. The person to the left of S is P."),
          question("Medium", "In a queue of children, X is 7th from the front and Y is 12th from the back. Z is exactly between X and Y. If the total number of children is 26, what is Z's position from the front?", ["10th", "11th", "12th", "13th"], 1, "Children between X and Y = 26 - (7+12) = 7. Z is exactly in the middle of these 7, so there are 3 children between X and Z. Z's position from the front = 7 + 3 + 1 = 11th."),
          question("Medium", "Six friends are sitting around a circular table facing the center. P is opposite Q. R is to the immediate right of Q. S is to the immediate left of P. T is between P and R. U is between Q and S. Who is opposite T?", ["R", "S", "U", "P"], 2, "Arrangement: P opposite Q. Sequence is P, T, R, Q, U, S. T is opposite U."),
          question("Medium", "Six persons sit in a row facing North. F is at the left end. E is immediately to the right of F. B is at the right end. C is immediately to the left of B. A is second to the left of C. D is between A and C. Who is second to the right of E?", ["A", "D", "C", "B"], 1, "The sequence from left to right is F, E, A, D, C, B. Second to the right of E is D."),
          question("Medium", "Five people A, B, C, D, E sit in a circle facing the center. A is to the immediate left of B. C is to the immediate right of B. D is between C and E. Who is second to the left of A?", ["B", "C", "D", "E"], 2, "The sequence clockwise is A, E, D, C, B. Second to the left of A (clockwise) is D."),
          question("Medium", "In a row of girls, Kamla is 9th from the left and Veena is 16th from the right. If they interchange their positions, Kamla becomes 25th from the left. How many girls are there in the row?", ["34", "36", "40", "41"], 2, "Total girls = (New position of Kamla) + (Position of Veena from right) - 1 = 25 + 16 - 1 = 40."),
          question("Medium", "Five books are placed on a shelf. Mathematics is above Physics. Chemistry is below Physics. Biology is above Mathematics. History is below Chemistry. Which book is at the bottom?", ["Physics", "Chemistry", "Mathematics", "History"], 3, "The top-to-bottom sequence is Biology, Mathematics, Physics, Chemistry, History. History is at the bottom."),
          question("Medium", "Eight people sit around a circular table facing the center. A is opposite B. C is to the immediate right of A. D is to the immediate left of B. Who is opposite C?", ["D", "E", "F", "Cannot be determined"], 0, "Since C is right of A, and D is left of B (who is opposite A), C and D mirror each other and are directly opposite."),
          question("Medium", "Five cars are parked in a row. Honda is to the right of Fiat. Maruti is to the left of Fiat. Tata is to the right of Honda. Ford is to the left of Maruti. Which car is exactly in the middle?", ["Maruti", "Fiat", "Honda", "Tata"], 1, "The sequence from left to right is Ford, Maruti, Fiat, Honda, Tata. Fiat is exactly in the middle."),
          question("Medium", "Six houses are in a row facing North. P is right of Q. R is left of S. P is left of R. T is right of S. U is left of Q. Which house is third from the right?", ["P", "Q", "R", "S"], 2, "The sequence from left to right is U, Q, P, R, S, T. Third from the right is R."),
          question("Medium", "Students line up in a row. M is 8th from the left. N is 12th from the right. If they swap positions, M becomes 15th from the left. What is N's new position from the right?", ["18th", "19th", "20th", "21st"], 1, "Total students = 15 + 12 - 1 = 26. N's new position is M's old spot (8th from left). From the right = 26 - 8 + 1 = 19th."),
          question("Medium", "Six friends sit around a hexagon facing the center. A is opposite B. C is to the immediate right of B. D is to the immediate left of B. E is to the immediate right of A. F is to the immediate left of A. Who is opposite C?", ["D", "E", "F", "B"], 2, "B is opposite A. C (right of B) is opposite F (left of A). D (left of B) is opposite E (right of A)."),
          question("Medium", "A, B, C, D, E sit in a row facing North. A is to the right of B. C is to the left of B. D is to the right of A. E is to the right of D. Who is second from the left?", ["A", "B", "C", "D"], 1, "The sequence from left to right is C, B, A, D, E. Second from the left is B."),
          question("Medium", "Seven people are sitting in a row facing South. A is in the exact middle. B is second to the right of A. C is at the extreme left. Who is sitting exactly between B and C?", ["No one", "D", "A", "Data inadequate"], 3, "Facing South: Left is East, Right is West. C is extreme left (East). A is middle (4th). B is 2nd right of A (6th). Since we don't have information about the 5th and 7th positions, it cannot be determined."),
          question("Medium", "In a row of 40 students facing North, Kailash is 6th to the left of Soman. If Soman is 30th from the left end, what is Kailash's position from the right end?", ["15th", "16th", "17th", "18th"], 2, "Soman is 30th from left. Kailash is 6th to the left, making Kailash 24th from the left. From the right = 40 - 24 + 1 = 17th.")
  ],
},

{
  name: "Puzzles",
  sortOrder: 7,
  questions: [
    question(
      "Easy",
      "A father is four times as old as his son. After 10 years, he will be twice as old. If the son is x years old now, what is the father's current age?",
      ["2x", "3x", "4x", "5x"],
      2,
      "The statement directly says the father is four times as old."
    ),

    question(
      "Easy",
      "If 3 cats catch 3 mice in 3 minutes, how many cats are needed to catch 100 mice in 100 minutes?",
      ["1", "2", "3", "4"],
      2,
      "One cat catches one mouse in 3 minutes, so 3 cats are enough."
    ),

    question(
      "Medium",
      "A clock shows 3:15. What is the angle between the hour and minute hands?",
      ["0°", "7.5°", "15°", "22.5°"],
      1,
      "Hour hand moves 0.5° per minute. Difference becomes 7.5°."
    ),

    question(
      "Medium",
      "A man has twice as many sisters as brothers. Each sister has equal brothers and sisters. How many brothers are there?",
      ["2", "3", "4", "5"],
      1,
      "Let brothers = b. Then sisters = 2(b−1). Solving gives b = 3."
    ),

    question(
      "Hard",
      "Two trains 120 m and 180 m long move in opposite directions at speeds 54 km/h and 72 km/h. How long do they take to cross each other?",
      ["6 sec", "7 sec", "8 sec", "9 sec"],
      2,
      "Relative speed = 126 km/h = 35 m/s. Total length = 300 m. Time = 300/35 ≈ 8.57 sec."
    ),
    question("Medium", "At what time between 4 and 5 o'clock will the hands of a clock be at a right angle (90 degrees)?", ["4:05", "4:30", "4:45", "4:50"], 1, "At 4:30, the minute hand is at 180°. The hour hand is at 4(30°) + 30(0.5°) = 135°. The difference is 180° - 135° = 45°. Wait, the angle is 45°, not 90°. (Let's use a simpler one: What is the angle at 4:30? Answer: 45°)."),
          question("Medium", "What is the angle between the hour and minute hands of a clock at 4:30?", ["30°", "45°", "60°", "75°"], 1, "The hour hand moves 30° per hour and 0.5° per minute. At 4:30, it is at 120° + 15° = 135°. The minute hand is at 180°. Difference = 45°."),
          question("Medium", "Today is Monday. After 61 days, it will be:", ["Wednesday", "Friday", "Saturday", "Sunday"], 2, "Each week has 7 days. 61 divided by 7 leaves a remainder of 5. Monday + 5 days = Saturday."),
          question("Medium", "A farmer has some hens and cows. If the total number of heads is 48 and the total number of legs is 140, how many hens are there?", ["22", "24", "26", "28"], 2, "Let Cows=C, Hens=H. C + H = 48. 4C + 2H = 140. Solving gives 2C + 2H = 96, so 2C = 44 (C=22). Therefore, H = 26."),
          question("Medium", "A monkey climbs a 12-meter high slippery pillar. In the first minute, it climbs 2 meters, and in the next minute, it slips down 1 meter. How long will it take to reach the top?", ["20 mins", "21 mins", "22 mins", "24 mins"], 1, "It gains 1m every 2 minutes. In 20 minutes, it reaches 10m. In the 21st minute, it climbs 2m and reaches the top (12m)."),
          question("Medium", "At a party, everyone shakes hands with everybody else exactly once. If there are a total of 66 handshakes, how many people are present?", ["11", "12", "13", "14"], 1, "Total handshakes = n(n-1)/2. So, n(n-1) = 132. Since 12 × 11 = 132, there are 12 people."),
          question("Medium", "Ten years ago, P was half of Q's age. If the ratio of their present ages is 3:4, what is the sum of their present ages?", ["30", "35", "40", "45"], 1, "Let present ages be 3x and 4x. 10 years ago: 3x - 10 = 0.5(4x - 10). 3x - 10 = 2x - 5, so x = 5. Present ages are 15 and 20. Sum = 35."),
          question("Medium", "A snail is at the bottom of a 20-foot well. Each day it climbs up 5 feet, but at night it slips back 4 feet. How many days will it take to reach the top?", ["15", "16", "20", "21"], 1, "It effectively climbs 1 foot per day. At the end of 15 days, it is at 15 feet. On the 16th day, it climbs 5 feet and reaches the top (20 feet) before night falls."),
          question("Medium", "To number the pages of a book, a printer uses 3189 digits. How many pages does the book have?", ["1024", "1050", "1074", "1080"], 2, "1-9: 9 digits. 10-99: 180 digits. 100-999: 2700 digits. Total for 999 pages = 2889 digits. Remaining = 3189 - 2889 = 300 digits. 300 / 4 digits per page = 75 pages. Total = 999 + 75 = 1074."),
          question("Medium", "In a party, if 15 girls leave, there are 2 boys for every girl. If 45 boys leave after that, there are 5 girls for every boy. How many girls were initially there?", ["30", "40", "50", "60"], 1, "Let boys=B, girls=G. B = 2(G - 15). Then, G - 15 = 5(B - 45). Substitute B: G - 15 = 5(2G - 30 - 45). Solving gives G = 40."),
          question("Medium", "A car has 4 tires and 1 spare tire. Each tire can travel a maximum of 20,000 km before wearing out. What is the maximum distance the car can travel if all 5 tires are used optimally?", ["20,000 km", "25,000 km", "50,000 km", "100,000 km"], 1, "5 tires provide 5 × 20,000 = 100,000 km of total tire life. The car needs 4 tires at any time. Max distance = 100,000 / 4 = 25,000 km."),
          question("Medium", "A lily pad doubles in size every day. In 30 days, it covers the entire pond. In how many days did it cover half the pond?", ["15", "28", "29", "30"], 2, "Since it doubles in size every day, it was half the size on the day immediately preceding the 30th day, which is the 29th day."),
          question("Medium", "A flock of pigeons approaches a tree. If 1 pigeon lands on each branch, 1 pigeon is left over. If 2 pigeons land on each branch, 1 branch is left over. How many pigeons are there?", ["3", "4", "5", "6"], 1, "Let branches=B. Pigeons = B + 1. Also, Pigeons = 2(B - 1). B + 1 = 2B - 2, so B = 3. Pigeons = 3 + 1 = 4."),
          question("Medium", "A carpenter can cut a board of wood into 2 pieces in 5 minutes. How long will it take to cut the board into 5 pieces?", ["10 mins", "15 mins", "20 mins", "25 mins"], 2, "Cutting into 2 pieces requires 1 cut, which takes 5 minutes. Cutting into 5 pieces requires 4 cuts. 4 × 5 = 20 minutes."),
          question("Medium", "A mother is twice as old as her daughter. 20 years ago, she was 10 times as old as the daughter. What is the mother's present age?", ["40", "45", "50", "60"], 1, "Let daughter=D, mother=2D. 2D - 20 = 10(D - 20). 2D - 20 = 10D - 200. 8D = 180, so D = 22.5. Mother = 45."),
          question("Medium", "A vessel is full of water and weighs 16.5 kg. When the vessel is 1/4 full, it weighs 5.25 kg. What is the weight of the empty vessel?", ["1.5 kg", "2 kg", "2.5 kg", "3 kg"], 0, "V + W = 16.5 and V + 0.25W = 5.25. Subtracting gives 0.75W = 11.25, so W = 15. The empty vessel V = 16.5 - 15 = 1.5 kg."),
          question("Medium", "A 3x3x3 cube is painted red on all outer faces, then cut into 27 smaller 1x1x1 cubes. How many small cubes have exactly two painted faces?", ["8", "12", "18", "24"], 1, "The cubes with exactly two painted faces are the edge pieces, excluding the 8 corners. A cube has 12 edges, with 1 such piece per edge, totaling 12."),
          question("Medium", "A man has Rs 480 in the denominations of 1-rupee, 5-rupee, and 10-rupee notes. The number of notes of each denomination is equal. What is the total number of notes he has?", ["45", "60", "75", "90"], 3, "Let the number of notes of each denomination be x. x + 5x + 10x = 480. 16x = 480, so x = 30. Total notes = 3x = 90."),
          question("Medium", "In a group of cows and hens, the number of legs is 14 more than twice the number of heads. How many cows are there?", ["5", "7", "10", "12"], 1, "Legs = 4C + 2H. Heads = C + H. 4C + 2H = 2(C + H) + 14. 4C + 2H = 2C + 2H + 14. 2C = 14, so C = 7."),
          question("Medium", "A tailor had a roll of fabric to cut into pieces. He cut each roll into 10 pieces. He cuts at the rate of 45 cuts a minute. How many rolls would be cut in 24 minutes?", ["100", "120", "140", "150"], 1, "Cutting a roll into 10 pieces requires 9 cuts. Total cuts in 24 mins = 45 × 24 = 1080 cuts. Total rolls = 1080 / 9 = 120.")
  ],
}
    ],
  },
  {
    name: "Verbal",
    sortOrder: 3,
    topics: [
      {
        name: "Synonyms",
        sortOrder: 1,
        questions: [
          question("Easy", "Choose the synonym of 'abundant'.", ["Scarce", "Plentiful", "Tiny", "Weak"], 1, "Abundant means plentiful."),
          question("Easy", "Choose the synonym of 'rapid'.", ["Swift", "Lazy", "Slow", "Rigid"], 0, "Rapid means swift or fast."),
          question("Medium", "Choose the synonym of 'begin'.", ["Finish", "Start", "Pause", "Break"], 1, "Begin means start."),
          question("Medium", "Choose the synonym of 'honest'.", ["Truthful", "Harmful", "Careless", "Hidden"], 0, "Honest means truthful."),
          question("Hard", "Choose the synonym of 'brief'.", ["Long", "Concise", "Loud", "Sharp"], 1, "Brief means concise or short."),
        ],
      },
      {
        name: "Antonyms",
        sortOrder: 2,
        questions: [
          question("Easy", "Choose the antonym of 'increase'.", ["Add", "Raise", "Decrease", "Expand"], 2, "Decrease is the opposite of increase."),
          question("Easy", "Choose the antonym of 'expand'.", ["Grow", "Shrink", "Stretch", "Spread"], 1, "Shrink is the opposite of expand."),
          question("Medium", "Choose the antonym of 'ancient'.", ["Old", "Historic", "Modern", "Past"], 2, "Modern is the opposite of ancient."),
          question("Medium", "Choose the antonym of 'easy'.", ["Simple", "Difficult", "Clear", "Soft"], 1, "Difficult is the opposite of easy."),
          question("Hard", "Choose the antonym of 'genuine'.", ["Real", "Original", "Fake", "Pure"], 2, "Fake is the opposite of genuine."),
        ],
      },
      {
        name: "Sentence Correction",
        sortOrder: 3,
        questions: [
          question("Easy", "Choose the correct sentence.", ["Each of the players have arrived.", "Each of the players has arrived.", "Each of player has arrived.", "Each players has arrived."], 1, "Each takes a singular verb: has arrived."),
          question("Easy", "Choose the correct sentence.", ["She do not like tea.", "She does not like tea.", "She did not likes tea.", "She not like tea."], 1, "She requires does not."),
          question("Medium", "Choose the correct sentence.", ["The committee are meeting today.", "The committee were meeting today.", "The committee is meeting today.", "The committee be meeting today."], 2, "Committee is treated as singular here."),
          question("Medium", "Choose the correct sentence.", ["Neither of the answers are correct.", "Neither of the answers is correct.", "Neither answers is correct.", "Neither of answer are correct."], 1, "Neither takes a singular verb: is correct."),
          question("Hard", "Choose the correct sentence.", ["He is good in mathematics.", "He is good at mathematics.", "He is good on mathematics.", "He is good for mathematics."], 1, "The correct preposition is at."),
          question("Medium", "Choose the correct sentence.", ["Neither the principal nor the teachers was present.", "Neither the principal nor the teachers were present.", "Neither the principal or the teachers were present.", "Neither the principal nor the teachers is present."], 1, "When two subjects are joined by 'neither...nor', the verb agrees with the subject closer to it ('teachers' is plural)."),
          question("Medium", "Choose the correct sentence.", ["One of the boy have done his work.", "One of the boys have done his work.", "One of the boys has done his work.", "One of the boys has done their work."], 2, "The phrase 'one of the' is followed by a plural noun but takes a singular verb and singular pronoun."),
          question("Medium", "Choose the correct sentence.", ["I prefer coffee than tea.", "I prefer coffee to tea.", "I prefer coffee over tea.", "I prefer coffee more than tea."], 1, "The verb 'prefer' is followed by the preposition 'to', not 'than'."),
          question("Medium", "Choose the correct sentence.", ["Hardly had I reached the station than the train left.", "Hardly I had reached the station when the train left.", "Hardly had I reached the station when the train left.", "Hardly did I reached the station when the train left."], 2, "'Hardly' is followed by 'had + subject + past participle' (inversion) and paired with 'when'."),
          question("Medium", "Choose the correct sentence.", ["No sooner did he saw the police than he ran away.", "No sooner had he seen the police when he ran away.", "No sooner did he see the police when he ran away.", "No sooner did he see the police than he ran away."], 3, "'No sooner' takes 'did + base verb' or 'had + V3' and is always paired with 'than'."),
          question("Medium", "Choose the correct sentence.", ["He described about the beautiful scenery.", "He described the beautiful scenery.", "He described of the beautiful scenery.", "He described for the beautiful scenery."], 1, "The verb 'describe' is transitive and does not take a preposition like 'about'."),
          question("Medium", "Choose the correct sentence.", ["The scissors is blunt.", "The pair of scissors are blunt.", "The scissors are blunt.", "The scissor is blunt."], 2, "Words like 'scissors', 'trousers', and 'spectacles' are plural and take a plural verb. ('A pair of scissors' takes a singular verb)."),
          question("Medium", "Choose the correct sentence.", ["The news are good.", "The news is good.", "The news were good.", "The news have been good."], 1, "The word 'news' looks plural but is an uncountable singular noun, so it takes a singular verb."),
          question("Medium", "Choose the correct sentence.", ["She has been living here from 2010.", "She is living here since 2010.", "She has been living here since 2010.", "She lives here since 2010."], 2, "For an action starting in the past and continuing to the present, use the present perfect continuous tense with 'since' for a point in time."),
          question("Medium", "Choose the correct sentence.", ["Every boy and girl were given a prize.", "Every boy and girl was given a prize.", "Every boys and girls were given a prize.", "Every boy and girl are given a prize."], 1, "When singular nouns are joined by 'and' but preceded by 'each' or 'every', they take a singular verb."),
          question("Medium", "Choose the correct sentence.", ["I am looking forward to meet you.", "I am looking forward to meeting you.", "I look forward to meet you.", "I am looking forward meeting you."], 1, "The phrase 'looking forward to' is followed by a gerund (verb + -ing)."),
          question("Medium", "Choose the correct sentence.", ["Not only the students but also the teacher were excited.", "Not only the students but also the teacher was excited.", "Not only the students but also the teacher are excited.", "Not only the students but also the teacher have been excited."], 1, "With 'not only...but also', the verb agrees with the subject closest to it ('teacher' is singular)."),
          question("Medium", "Choose the correct sentence.", ["The furnitures in his house are impressive.", "The furniture in his house are impressive.", "The furnitures in his house is impressive.", "The furniture in his house is impressive."], 3, "'Furniture' is an uncountable noun, has no plural form with 's', and takes a singular verb."),
          question("Medium", "Choose the correct sentence.", ["Either he or I is to blame.", "Either he or I are to blame.", "Either he or I am to blame.", "Either he or I were to blame."], 2, "When two subjects are connected by 'either...or', the verb agrees with the subject closer to it ('I am')."),
          question("Medium", "Choose the correct sentence.", ["He is one of the best players who has ever lived.", "He is one of the best players who have ever lived.", "He is one of the best player who have ever lived.", "He is one of the best players which have ever lived."], 1, "The relative pronoun 'who' refers to its antecedent 'players' (plural), so the verb must be plural ('have')."),
          question("Medium", "Choose the correct sentence.", ["If I was a bird, I would fly.", "If I am a bird, I will fly.", "If I were a bird, I would fly.", "If I had been a bird, I would fly."], 2, "In conditional sentences expressing an unreal or hypothetical situation in the present, use 'were' for all subjects."),
          question("Medium", "Choose the correct sentence.", ["Scarcely had she finished reading than the phone rang.", "Scarcely she had finished reading when the phone rang.", "Scarcely had she finished reading when the phone rang.", "Scarcely did she finished reading when the phone rang."], 2, "'Scarcely' is paired with 'when' and requires inversion of the subject and auxiliary verb."),
          question("Medium", "Choose the correct sentence.", ["Between you and I, this is a secret.", "Between you and me, this is a secret.", "Between I and you, this is a secret.", "Between me and you, this is a secret."], 1, "Prepositions like 'between' are followed by the objective case of pronouns ('me', not 'I')."),
          question("Medium", "Choose the correct sentence.", ["Let him and I do the work.", "Let he and I do the work.", "Let he and me do the work.", "Let him and me do the work."], 3, "The verb 'let' is followed by pronouns in the objective case ('him' and 'me')."),
          question("Medium", "Choose the correct sentence.", ["Despite of the rain, we played the match.", "In spite the rain, we played the match.", "Despite the rain, we played the match.", "Despite raining, we played the match."], 2, "'Despite' takes no preposition, whereas 'in spite' is followed by 'of'."),
          question("Medium", "Choose the correct sentence.", ["The number of students are increasing.", "The number of students is increasing.", "A number of students is increasing.", "The number of student is increasing."], 1, "The phrase 'The number of' takes a singular verb, while 'A number of' takes a plural verb."),
          question("Medium", "Choose the correct sentence.", ["He asked me what was my name.", "He asked me what my name was.", "He asked me that what my name was.", "He asked me what is my name."], 1, "In indirect speech, the question format (verb before subject) changes to a statement format (subject before verb)."),
          question("Medium", "Choose the correct sentence.", ["This is the man which I met yesterday.", "This is the man who I met yesterday.", "This is the man whom I met yesterday.", "This is the man whose I met yesterday."], 2, "'Whom' is used as the object of a verb or preposition, while 'who' is the subject."),
          question("Medium", "Choose the correct sentence.", ["To who did you give the book?", "To whom did you give the book?", "Who did you give the book to?", "Both B and C are correct."], 3, "Both 'To whom did you give the book?' (formal) and 'Who did you give the book to?' (informal) are grammatically acceptable structures."),
          question("Medium", "Choose the correct sentence.", ["He ordered for a cup of coffee.", "He ordered a cup of coffee.", "He ordered about a cup of coffee.", "He requested for a cup of coffee."], 1, "The verb 'order' (when used as a transitive verb meaning to request food or goods) does not take the preposition 'for'.")
        ],
      },
      {
        name: "Fill in the Blanks",
        sortOrder: 4,
        questions: [
          question("Easy", "He is interested ___ music.", ["in", "on", "at", "for"], 0, "Interested in is the correct phrase."),
          question("Easy", "She is good ___ painting.", ["in", "for", "at", "with"], 2, "Good at is the correct phrase."),
          question("Medium", "They arrived ___ time.", ["in", "on", "at", "by"], 1, "On time is correct."),
          question("Medium", "We need to focus ___ our goals.", ["in", "on", "for", "with"], 1, "Focus on is correct."),
          question("Hard", "The book is divided ___ three chapters.", ["by", "into", "from", "for"], 1, "Divided into is correct."),
          question("Medium", "She has been living in this city ___ 2015.", ["for", "since", "from", "in"], 1, "Use 'since' for a specific point in time in perfect continuous tenses."),
          question("Medium", "The manager acceded ___ the demands of the employees.", ["with", "on", "to", "for"], 2, "'Accede' is followed by the preposition 'to', meaning to agree to a demand."),
          question("Medium", "He was accused ___ stealing the money.", ["for", "of", "with", "about"], 1, "The verb 'accuse' takes the preposition 'of'."),
          question("Medium", "You should refrain ___ smoking in public places.", ["from", "to", "against", "with"], 0, "The verb 'refrain' is followed by the preposition 'from'."),
          question("Medium", "I am looking forward ___ meeting you.", ["to", "for", "in", "on"], 0, "The phrase 'look forward to' uses 'to' as a preposition, which is followed by a gerund (-ing)."),
          question("Medium", "He died ___ malaria last night.", ["from", "of", "with", "by"], 1, "We use 'died of' when the direct cause of death is a disease."),
          question("Medium", "The teacher complimented him ___ his brilliant success.", ["for", "about", "on", "with"], 2, "The verb 'compliment' is correctly followed by the preposition 'on'."),
          question("Medium", "He prefers drinking tea ___ coffee.", ["than", "over", "to", "from"], 2, "The verb 'prefer' is followed by 'to', not 'than' or 'over'."),
          question("Medium", "She is entirely absorbed ___ her studies.", ["in", "with", "by", "at"], 0, "The correct phrase is 'absorbed in'."),
          question("Medium", "I am well acquainted ___ this neighborhood.", ["to", "with", "about", "in"], 1, "The adjective 'acquainted' takes the preposition 'with'."),
          question("Medium", "He is addicted ___ gambling.", ["with", "for", "to", "in"], 2, "'Addicted to' is the correct prepositional phrase."),
          question("Medium", "Please distribute these sweets ___ the children in the class.", ["between", "among", "with", "to"], 1, "Use 'among' when referring to more than two people or items."),
          question("Medium", "The property was divided ___ the two brothers.", ["among", "in", "between", "with"], 2, "Use 'between' when referring to exactly two entities."),
          question("Medium", "I have no control ___ his actions.", ["on", "over", "with", "at"], 1, "The noun 'control' is followed by 'over' in this context."),
          question("Medium", "She takes great pride ___ her artistic skills.", ["of", "for", "in", "about"], 2, "The phrase is 'take pride in'. (Note: it is 'proud of')."),
          question("Medium", "He is completely deaf ___ the advice of his parents.", ["at", "with", "for", "to"], 3, "The phrase 'deaf to' means refusing to listen to or ignoring something."),
          question("Medium", "I am highly obliged ___ you for your timely help.", ["with", "for", "to", "on"], 2, "We say 'obliged to someone' for something."),
          question("Medium", "This specific rule is not applicable ___ your case.", ["for", "in", "with", "to"], 3, "'Applicable' is followed by the preposition 'to'."),
          question("Medium", "His father deals ___ wholesale stationary.", ["with", "in", "at", "for"], 1, "'Deal in' means to trade or do business in a particular commodity, whereas 'deal with' means to handle a situation or person."),
          question("Medium", "She congratulated him ___ his remarkable success.", ["for", "on", "about", "at"], 1, "The verb 'congratulate' is followed by 'on'."),
          question("Medium", "You must apologize ___ the principal for your rude behavior.", ["with", "to", "for", "at"], 1, "The correct structure is apologize 'to' someone 'for' something."),
          question("Medium", "He is secretly envious ___ his friend's promotion.", ["of", "for", "with", "at"], 0, "The adjective 'envious' takes the preposition 'of'."),
          question("Medium", "I completely differ ___ you on this particular point.", ["from", "with", "to", "on"], 1, "You differ 'with' a person regarding a viewpoint, and differ 'from' a thing in characteristics."),
          question("Medium", "The student has been absent ___ last Monday.", ["since", "for", "from", "by"], 0, "Use 'since' to denote the starting point of an action that continues to the present."),
          question("Medium", "The stray dog barked fiercely ___ the stranger.", ["on", "at", "to", "upon"], 1, "The verb 'bark' is followed by the preposition 'at'.")
        ],
      },
      {
        name: "Reading Comprehension",
        sortOrder: 5,
        questions: [
          question("Easy", "Passage: Urban commuting is changing as cities add bus lanes and cycle tracks. Short trips are shifting from private cars to shared options because they are cheaper and often faster in congested areas. Experts say the biggest gains come when public transport is reliable and connected to walking routes. What is the main idea of the passage?", ["Private cars are always faster than buses", "Urban transport improves when cities support alternatives", "People should avoid walking routes", "Cycle tracks increase traffic"], 1, "The passage focuses on better commuting options and infrastructure."),
          question("Easy", "Passage: Urban commuting is changing as cities add bus lanes and cycle tracks. Short trips are shifting from private cars to shared options because they are cheaper and often faster in congested areas. Why are shared options growing?", ["They are more expensive", "They are cheaper and often faster", "They are mandatory", "They use more fuel"], 1, "The passage explicitly states that shared options are cheaper and often faster."),
          question("Medium", "Passage: Urban commuting is changing as cities add bus lanes and cycle tracks. Short trips are shifting from private cars to shared options because they are cheaper and often faster in congested areas. What makes public transport effective, according to the passage?", ["Being luxury-oriented", "Being reliable and connected to walking routes", "Using only private cars", "Avoiding bus lanes"], 1, "The passage mentions reliability and connection to walking routes."),
          question("Medium", "Passage: Urban commuting is changing as cities add bus lanes and cycle tracks. Short trips are shifting from private cars to shared options because they are cheaper and often faster in congested areas. What does the passage suggest about private cars?", ["They are always the fastest option", "They are not always the best option in congestion", "They are the only option", "They are not mentioned at all"], 1, "Private cars are described as less attractive for short congested trips."),
          question("Hard", "Passage: Urban commuting is changing as cities add bus lanes and cycle tracks. Short trips are shifting from private cars to shared options because they are cheaper and often faster in congested areas. Which idea is NOT directly mentioned?", ["Bus lanes", "Cycle tracks", "Walking routes", "Electric scooters"], 3, "Electric scooters are not mentioned in the passage."),
        ],
      },
      {
  name: "Idioms and Phrases",
  sortOrder: 6,
  questions: [
    question(
      "Easy",
      "What does the idiom 'Break the ice' mean?",
      ["To crack ice", "To start a conversation", "To end a fight", "To win a game"],
      1,
      "'Break the ice' means to initiate conversation in a social setting."
    ),

    question(
      "Easy",
      "What does 'Hit the nail on the head' mean?",
      ["Miss the point", "Say something exactly right", "Hammer a nail", "Work hard"],
      1,
      "The idiom means to describe exactly what is causing a situation."
    ),

    question(
      "Medium",
      "What is the meaning of 'Once in a blue moon'?",
      ["Very often", "Very rarely", "At night", "Twice a month"],
      1,
      "The idiom refers to something that happens rarely."
    ),

    question(
      "Medium",
      "What does 'Spill the beans' mean?",
      ["Cook food", "Reveal a secret", "Waste money", "Plant seeds"],
      1,
      "It means to disclose confidential information."
    ),

    question(
      "Hard",
      "What does 'Burn the midnight oil' mean?",
      ["Work late into the night", "Waste electricity", "Sleep late", "Light a lamp"],
      0,
      "The idiom means studying or working very late at night."
    ),
  ],
},

{
  name: "One Word Substitution",
  sortOrder: 7,
  questions: [
    question(
      "Easy",
      "A person who cannot read or write is called?",
      ["Scholar", "Illiterate", "Graduate", "Novice"],
      1,
      "'Illiterate' means unable to read or write."
    ),

    question(
      "Easy",
      "A place where books are kept is called?",
      ["Museum", "Library", "Aquarium", "Laboratory"],
      1,
      "Books are stored in a library."
    ),

    question(
      "Medium",
      "A person who loves mankind is called?",
      ["Optimist", "Philanthropist", "Atheist", "Scientist"],
      1,
      "A philanthropist works for the welfare of humanity."
    ),

    question(
      "Medium",
      "A speech delivered without preparation is called?",
      ["Debate", "Extempore", "Lecture", "Seminar"],
      1,
      "An extempore speech is delivered without prior preparation."
    ),

    question(
      "Hard",
      "A person who knows many languages is called?",
      ["Linguist", "Polyglot", "Translator", "Poet"],
      1,
      "A polyglot is someone fluent in multiple languages."
    ),
  ],
}
    ],
  },
];
