# 10. Programming first, AI last

The app runs on ordinary code. AI is used only where code is not enough, which means understanding or rewriting free text.

Claude Code is the tool that **builds** the app. That is separate from AI running **inside** the app, which this page limits.

## The test for using AI

Use AI only if all three are true:

1. The input is free text that fixed rules, lookups or templates cannot handle.
2. A wrong answer does no harm, because a person reviews it before anything happens.
3. The feature still works, with less convenience, when AI is off.

If any answer is no, write code.

## Who does what

| Feature | Runs on | Method |
|---|---|---|
| Role screens and filters | Code | D365 roles |
| All figures and KPIs | Code | Tested formulas |
| Headlines and summaries | Code | Rules and sentence templates |
| CFO commentary | Code | Rules find the largest causes, templates write the sentences |
| Charts | Code | ECharts |
| Approval routing and limits | Code | D365 workflow |
| Budget warnings | Code | Amount compared with remaining budget |
| Invoice hold reasons | Code | D365 matching results |
| Email matching | Code | Document number, sender address, priority list |
| Email type | Code | Keyword rules in English and Arabic. Unclear ones are marked "Needs review" |
| Fraud flag | Code | Address and bank-detail checks |
| Draft replies | Code | Templates filled from live facts |
| Reminders and escalations | Code | Power Automate schedules |
| Alerts | Code | Thresholds in settings |
| Reports | Code | Links and schedules |
| PowerPoint | Code | PptxGenJS |
| Assistant commands and common questions | Code | Pattern rules |
| **Assistant: questions no rule understands** | **AI** | Answer from supplied data only |
| **Rewriting a draft on request** | **AI** | User presses the button |
| **Email type when rules cannot tell** | **AI, optional** | Suggests a type. The user can change it |

AI has three uses, and no others. Adding one needs a new row here, approved by the project owner.

## How the code enforces this

- All AI calls go through one module: `src/ai/AiClient.ts`. Nothing else may import an AI connector.
- One setting, `aiEnabled`, turns all AI off. **It is off by default.**
- A lint rule or test fails the build if code outside `src/features/assistant` and `src/features/emails` imports `src/ai`.
- The full test suite runs with AI off. It must pass.
- AI never receives a tool or connection that can change data. It returns text or a proposal, and code checks it.
- Each answer shows whether rules or AI produced it.
- The app counts rule answers and AI answers, without storing the question text. If the same kind of question often reaches AI, write a rule for it.

## Improving over time

Review the counts every month. Turn frequent AI questions into rules, so AI use should fall as the app matures.
