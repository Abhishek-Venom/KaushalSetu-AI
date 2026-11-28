import type { SkillTestQuestion, SkillTestViolationReason } from '../src/types/index.ts';
import { normalizeSkill } from '../src/utils/skillMatcher.ts';

export interface SkillQuestionWithAnswer extends SkillTestQuestion {
  correctIndex: number;
}

export const SKILL_TEST_DURATION_SECONDS = 5 * 60; // 5 minutes
export const SKILL_TEST_PASS_PERCENT = 60; // 3/5 correct required

const QUESTION_BANK: Record<string, SkillQuestionWithAnswer[]> = {
  'html5 css3': [
    {
      id: 'html-1',
      prompt: 'Which HTML5 element semantically represents the main navigation links of a page?',
      options: ['<section>', '<nav>', '<header>', '<aside>'],
      correctIndex: 1,
    },
    {
      id: 'html-2',
      prompt: 'Which CSS property is used to turn a container into a Flexbox layout?',
      options: ['position: flex;', 'layout: flex;', 'display: flex;', 'float: flex;'],
      correctIndex: 2,
    },
    {
      id: 'html-3',
      prompt: 'Which attribute on <img> provides alternative text when an image cannot load or for screen readers?',
      options: ['title', 'caption', 'alt', 'aria-src'],
      correctIndex: 2,
    },
    {
      id: 'html-4',
      prompt: 'In CSS Box Model, which property adds space inside an element’s border around its content?',
      options: ['margin', 'padding', 'outline', 'gap'],
      correctIndex: 1,
    },
    {
      id: 'html-5',
      prompt: 'Which HTML input type validates basic email structure automatically in modern browsers?',
      options: ['type="text"', 'type="mail"', 'type="email"', 'type="contact"'],
      correctIndex: 2,
    },
  ],
  javascript: [
    {
      id: 'js-1',
      prompt: 'Which keyword declares a block-scoped variable whose reference cannot be reassigned?',
      options: ['var', 'let', 'const', 'static'],
      correctIndex: 2,
    },
    {
      id: 'js-2',
      prompt: 'What is the result of typeof null in JavaScript?',
      options: ['"null"', '"undefined"', '"object"', '"boolean"'],
      correctIndex: 2,
    },
    {
      id: 'js-3',
      prompt: 'Which Array method creates a new array containing only elements that pass a predicate test?',
      options: ['map()', 'filter()', 'reduce()', 'forEach()'],
      correctIndex: 1,
    },
    {
      id: 'js-4',
      prompt: 'What does === check compared to == in JavaScript?',
      options: [
        'Value only after type coercion',
        'Both value and data type without type coercion',
        'Object memory reference only',
        'String length equality',
      ],
      correctIndex: 1,
    },
    {
      id: 'js-5',
      prompt: 'Which syntax cleanly pauses execution inside an async function until a Promise settles?',
      options: ['defer', 'yield', 'await', 'hold'],
      correctIndex: 2,
    },
  ],
  react: [
    {
      id: 'react-1',
      prompt: 'Which React hook is used to manage local component state in a functional component?',
      options: ['useEffect', 'useState', 'useRef', 'useMemo'],
      correctIndex: 1,
    },
    {
      id: 'react-2',
      prompt: 'Why should each item rendered via .map() in React JSX include a unique "key" prop?',
      options: [
        'To encrypt component props',
        'To help React efficiently identify changed, added, or removed list elements',
        'To style elements automatically',
        'To prevent CSS inheritance',
      ],
      correctIndex: 1,
    },
    {
      id: 'react-3',
      prompt: 'When does useEffect(() => { ... }, []) run?',
      options: [
        'After every single re-render',
        'Only once after the initial mount (and cleanup on unmount)',
        'Before the component renders for the first time',
        'Only when props change',
      ],
      correctIndex: 1,
    },
    {
      id: 'react-4',
      prompt: 'How does data primarily flow between parent and child components in React?',
      options: [
        'Unidirectional (top-down via props)',
        'Bidirectional via DOM mutations',
        'Global variables only',
        'From child to parent automatically',
      ],
      correctIndex: 0,
    },
    {
      id: 'react-5',
      prompt: 'What is JSX in React?',
      options: [
        'A database query engine',
        'A syntax extension that allows writing HTML-like UI markup inside JavaScript/TypeScript',
        'A CSS preprocessor',
        'A Node.js HTTP server',
      ],
      correctIndex: 1,
    },
  ],
  python: [
    {
      id: 'py-1',
      prompt: 'Which Python data structure is ordered, mutable, and written with square brackets []?',
      options: ['tuple', 'set', 'list', 'dict'],
      correctIndex: 2,
    },
    {
      id: 'py-2',
      prompt: 'What is the output of len("Kaushal") in Python?',
      options: ['6', '7', '8', 'Error'],
      correctIndex: 1,
    },
    {
      id: 'py-3',
      prompt: 'Which keyword is used to define a function in Python?',
      options: ['func', 'function', 'def', 'lambda_def'],
      correctIndex: 2,
    },
    {
      id: 'py-4',
      prompt: 'What does a Python dictionary (dict) store?',
      options: ['Unique integers only', 'Key-value pairs', 'Sorted arrays only', 'Immutable strings only'],
      correctIndex: 1,
    },
    {
      id: 'py-5',
      prompt: 'Which exception handling block always runs after try/except, whether an error occurred or not?',
      options: ['catch', 'finally', 'ensure', 'always'],
      correctIndex: 1,
    },
  ],
  sql: [
    {
      id: 'sql-1',
      prompt: 'Which SQL clause filters rows returned by a SELECT query based on a condition?',
      options: ['GROUP BY', 'ORDER BY', 'WHERE', 'JOIN'],
      correctIndex: 2,
    },
    {
      id: 'sql-2',
      prompt: 'Which SQL constraint uniquely identifies each record in a table and disallows NULL values?',
      options: ['FOREIGN KEY', 'PRIMARY KEY', 'DEFAULT', 'INDEX'],
      correctIndex: 1,
    },
    {
      id: 'sql-3',
      prompt: 'Which SQL aggregate function returns the total number of matching rows?',
      options: ['SUM()', 'TOTAL()', 'COUNT()', 'ROWNUM()'],
      correctIndex: 2,
    },
    {
      id: 'sql-4',
      prompt: 'Which JOIN returns only rows that have matching values in both tables?',
      options: ['INNER JOIN', 'LEFT OUTER JOIN', 'CROSS JOIN', 'FULL JOIN'],
      correctIndex: 0,
    },
    {
      id: 'sql-5',
      prompt: 'Which SQL statement modifies existing rows in a database table?',
      options: ['INSERT INTO', 'ALTER TABLE', 'UPDATE', 'SELECT'],
      correctIndex: 2,
    },
  ],
  'git github': [
    {
      id: 'git-1',
      prompt: 'Which command stages modified files for the next commit?',
      options: ['git push', 'git add', 'git branch', 'git log'],
      correctIndex: 1,
    },
    {
      id: 'git-2',
      prompt: 'Which command downloads a remote repository onto your local machine for the first time?',
      options: ['git init', 'git clone', 'git merge', 'git status'],
      correctIndex: 1,
    },
    {
      id: 'git-3',
      prompt: 'What does "git status" display?',
      options: [
        'All GitHub user passwords',
        'Working tree state, staged changes, and untracked files',
        'Compiled TypeScript output',
        'Server CPU load',
      ],
      correctIndex: 1,
    },
    {
      id: 'git-4',
      prompt: 'Why are feature branches used in Git workflows?',
      options: [
        'To isolate new work without breaking the main branch',
        'To delete commit history automatically',
        'To compress images',
        'To bypass code review',
      ],
      correctIndex: 0,
    },
    {
      id: 'git-5',
      prompt: 'On GitHub, what is a Pull Request (PR)?',
      options: [
        'A request to shut down a server',
        'A proposal to review and merge changes from one branch into another',
        'An npm package download',
        'A database backup tool',
      ],
      correctIndex: 1,
    },
  ],
  'responsive design': [
    {
      id: 'resp-1',
      prompt: 'Which CSS feature applies different styles based on screen width or device orientation?',
      options: ['@keyframes', '@media queries', '@import', '@font-face'],
      correctIndex: 1,
    },
    {
      id: 'resp-2',
      prompt: 'Which HTML <meta> tag ensures proper scaling on mobile phone screens?',
      options: [
        '<meta name="charset">',
        '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
        '<meta name="robots">',
        '<meta name="author">',
      ],
      correctIndex: 1,
    },
    {
      id: 'resp-3',
      prompt: 'What does "mobile-first" CSS design mean?',
      options: [
        'Blocking desktop browsers completely',
        'Writing base styles for small screens first and adding min-width breakpoints for larger screens',
        'Using fixed 1200px widths everywhere',
        'Hiding all navigation links',
      ],
      correctIndex: 1,
    },
    {
      id: 'resp-4',
      prompt: 'Which CSS unit scales relative to the root (<html>) font size?',
      options: ['px', 'cm', 'rem', 'pt'],
      correctIndex: 2,
    },
    {
      id: 'resp-5',
      prompt: 'Which property prevents an image from overflowing its narrower container?',
      options: ['max-width: 100%; height: auto;', 'width: 2000px;', 'overflow: scroll;', 'position: fixed;'],
      correctIndex: 0,
    },
  ],
  'rest apis': [
    {
      id: 'api-1',
      prompt: 'Which HTTP method is conventionally used to retrieve a resource without modifying server state?',
      options: ['POST', 'GET', 'DELETE', 'PATCH'],
      correctIndex: 1,
    },
    {
      id: 'api-2',
      prompt: 'What does HTTP status code 404 indicate?',
      options: ['Success', 'Created', 'Resource Not Found', 'Unauthorized'],
      correctIndex: 2,
    },
    {
      id: 'api-3',
      prompt: 'Which lightweight data interchange format is most widely used by modern REST APIs?',
      options: ['JSON', 'BMP', 'MP3', 'CSV only'],
      correctIndex: 0,
    },
    {
      id: 'api-4',
      prompt: 'Which HTTP status code indicates a new resource was successfully created?',
      options: ['201', '302', '400', '503'],
      correctIndex: 0,
    },
    {
      id: 'api-5',
      prompt: 'Where are Bearer authentication tokens typically sent in REST API requests?',
      options: ['Inside the URL path', 'In the Authorization HTTP header', 'In HTML alt tags', 'Inside SVG comments'],
      correctIndex: 1,
    },
  ],
  'data structures': [
    {
      id: 'dsa-1',
      prompt: 'Which data structure follows the LIFO (Last-In, First-Out) principle?',
      options: ['Queue', 'Stack', 'Hash Table', 'Binary Tree'],
      correctIndex: 1,
    },
    {
      id: 'dsa-2',
      prompt: 'Which data structure follows the FIFO (First-In, First-Out) principle?',
      options: ['Stack', 'Queue', 'Heap', 'Graph'],
      correctIndex: 1,
    },
    {
      id: 'dsa-3',
      prompt: 'What is the time complexity of Binary Search on a sorted array of N elements?',
      options: ['O(1)', 'O(log N)', 'O(N)', 'O(N^2)'],
      correctIndex: 1,
    },
    {
      id: 'dsa-4',
      prompt: 'What is the average-case lookup time complexity in a well-distributed Hash Map?',
      options: ['O(1)', 'O(N)', 'O(N log N)', 'O(2^N)'],
      correctIndex: 0,
    },
    {
      id: 'dsa-5',
      prompt: 'What does each node in a singly linked list contain?',
      options: [
        'Only an index integer',
        'Data and a pointer/reference to the next node',
        'Two parent pointers',
        'A fixed-size array of 100 slots',
      ],
      correctIndex: 1,
    },
  ],
  'manual testing concepts': [
    {
      id: 'qa-1',
      prompt: 'What is the primary goal of regression testing?',
      options: [
        'Testing only brand-new UI colors',
        'Ensuring recent code changes have not broken existing working features',
        'Deleting old test cases',
        'Measuring internet speed',
      ],
      correctIndex: 1,
    },
    {
      id: 'qa-2',
      prompt: 'What is a "Boundary Value Analysis" test case for an input field accepting 1 to 100?',
      options: [
        'Testing 0, 1, 2, 99, 100, and 101',
        'Testing only 50',
        'Testing random emojis only',
        'Skipping validation tests',
      ],
      correctIndex: 0,
    },
    {
      id: 'qa-3',
      prompt: 'Which document lists step-by-step actions, preconditions, test data, and expected results?',
      options: ['Release Note', 'Test Case', 'Invoice', 'Source Map'],
      correctIndex: 1,
    },
    {
      id: 'qa-4',
      prompt: 'What is the difference between Smoke Testing and Sanity Testing?',
      options: [
        'Smoke checks basic build stability across key flows; Sanity checks a specific fix or module deeply',
        'They are identical terms',
        'Sanity testing only happens before coding starts',
        'Smoke testing requires hardware sensors',
      ],
      correctIndex: 0,
    },
    {
      id: 'qa-5',
      prompt: 'In a bug report, what are "Steps to Reproduce"?',
      options: [
        'Developer salary details',
        'Exact ordered actions a developer follows to trigger the defect reliably',
        'Database schema diagrams',
        'Marketing copy',
      ],
      correctIndex: 1,
    },
  ],
  'ms office excel': [
    {
      id: 'excel-1',
      prompt: 'Which symbol MUST start every formula in Microsoft Excel?',
      options: ['#', '=', '@', '$'],
      correctIndex: 1,
    },
    {
      id: 'excel-2',
      prompt: 'Which Excel function adds all numeric values in cells A1 through A10?',
      options: ['=ADD(A1:A10)', '=SUM(A1:A10)', '=TOTAL(A1-A10)', '=COUNT(A1:A10)'],
      correctIndex: 1,
    },
    {
      id: 'excel-3',
      prompt: 'What is VLOOKUP / XLOOKUP primarily used for in spreadsheets?',
      options: [
        'Drawing shapes',
        'Searching for a matching key value in one table/range and retrieving related column data',
        'Changing page margins',
        'Compressing PDF files',
      ],
      correctIndex: 1,
    },
    {
      id: 'excel-4',
      prompt: 'Which feature summarizes large datasets by grouping rows/columns and calculating totals dynamically?',
      options: ['Spell Check', 'PivotTable', 'WordArt', 'Track Changes'],
      correctIndex: 1,
    },
    {
      id: 'excel-5',
      prompt: 'What does making a cell reference absolute ($A$1) do when copying a formula?',
      options: [
        'Converts numbers to text',
        'Keeps both column A and row 1 fixed instead of shifting',
        'Deletes the cell',
        'Rounds to the nearest integer',
      ],
      correctIndex: 1,
    },
  ],
  'basic computer operations': [
    {
      id: 'comp-1',
      prompt: 'Which keyboard shortcut copies selected text or files in Windows/Linux?',
      options: ['Ctrl + X', 'Ctrl + C', 'Ctrl + V', 'Ctrl + Z'],
      correctIndex: 1,
    },
    {
      id: 'comp-2',
      prompt: 'What does Ctrl + Z perform in most desktop applications?',
      options: ['Print page', 'Undo last action', 'Close window', 'Save as PDF'],
      correctIndex: 1,
    },
    {
      id: 'comp-3',
      prompt: 'Which file format preserves document layout identically across different devices for official forms?',
      options: ['.pdf', '.tmp', '.bat', '.log'],
      correctIndex: 0,
    },
    {
      id: 'comp-4',
      prompt: 'What is the purpose of creating organized folders on a computer?',
      options: [
        'Increasing monitor brightness',
        'Structuring documents logically so records can be retrieved quickly',
        'Boosting Wi-Fi signal',
        'Deleting operating system files',
      ],
      correctIndex: 1,
    },
    {
      id: 'comp-5',
      prompt: 'Why should you safely log out and lock a shared office or CSC computer after work?',
      options: [
        'To protect citizen/candidate data and prevent unauthorized account access',
        'To speed up keyboard typing',
        'To erase downloaded fonts',
        'To reset screen resolution',
      ],
      correctIndex: 0,
    },
  ],
  'financial literacy': [
    {
      id: 'fin-1',
      prompt: 'What is the primary purpose of keeping an emergency savings reserve in a bank account?',
      options: [
        'To earn speculative lottery prizes',
        'To handle unexpected medical, crop, or family expenses without high-interest debt',
        'To avoid KYC verification',
        'To pay late fees',
      ],
      correctIndex: 1,
    },
    {
      id: 'fin-2',
      prompt: 'What does EMI stand for in retail and rural micro-loans?',
      options: [
        'Equal Monetary Index',
        'Equated Monthly Installment',
        'Electronic Money Identifier',
        'Emergency Micro Insurance',
      ],
      correctIndex: 1,
    },
    {
      id: 'fin-3',
      prompt: 'Why is compound interest important to understand when borrowing vs. saving?',
      options: [
        'Interest is calculated on both principal and accumulated interest over time',
        'Compound interest always equals zero',
        'It only applies to foreign currencies',
        'It removes the principal amount',
      ],
      correctIndex: 0,
    },
    {
      id: 'fin-4',
      prompt: 'Which Indian payment rail enables instant bank-to-bank mobile transfers using a virtual address or QR code?',
      options: ['UPI (Unified Payments Interface)', 'SWIFT Paper Draft', 'Cheque Clearing Only', 'Postal Order'],
      correctIndex: 0,
    },
    {
      id: 'fin-5',
      prompt: 'What should NEVER be shared with any caller claiming to be from a bank or government scheme?',
      options: [
        'Bank branch IFSC code',
        'ATM PIN, UPI PIN, or one-time password (OTP)',
        'Bank name',
        'Branch city',
      ],
      correctIndex: 1,
    },
  ],
  'kyc documentation': [
    {
      id: 'kyc-1',
      prompt: 'What does KYC stand for in banking and financial services?',
      options: ['Keep Your Cash', 'Know Your Customer', 'Key Yield Calculation', 'Know Your Credit'],
      correctIndex: 1,
    },
    {
      id: 'kyc-2',
      prompt: 'Which of the following is an Officially Valid Document (OVD) for KYC in India?',
      options: [
        'Aadhaar Card / Passport / Voter ID / Driving Licence',
        'Handwritten notebook slip',
        'Social media profile screenshot',
        'Unverified grocery receipt',
      ],
      correctIndex: 0,
    },
    {
      id: 'kyc-3',
      prompt: 'Why must a BC/banking executive verify the original ID against the photocopy or e-KYC record?',
      options: [
        'To prevent identity fraud, impersonation, and money laundering',
        'To increase paper consumption',
        'To delay customer onboarding',
        'To change customer phone numbers',
      ],
      correctIndex: 0,
    },
    {
      id: 'kyc-4',
      prompt: 'What is e-KYC in rural micro-banking?',
      options: [
        'Paperless electronic identity verification using Aadhaar authentication with customer consent',
        'Mailing physical letters abroad',
        'Opening accounts without any ID',
        'Printing ATM cards at home',
      ],
      correctIndex: 0,
    },
    {
      id: 'kyc-5',
      prompt: 'How should mismatch in spelling between a customer’s PAN and Aadhaar be handled during onboarding?',
      options: [
        'Ignore the mismatch silently',
        'Follow bank compliance guidelines for correction/supporting proof before approval',
        'Alter the PDF manually',
        'Submit someone else’s ID',
      ],
      correctIndex: 1,
    },
  ],
  'farmer communication': [
    {
      id: 'farm-1',
      prompt: 'What is the most effective way to explain an AgriTech advisory or weather alert to rural farmers?',
      options: [
        'Using complex English software jargon',
        'Communicating clearly in the local regional language with practical examples',
        'Sending raw JSON logs',
        'Speaking only over automated emails',
      ],
      correctIndex: 1,
    },
    {
      id: 'farm-2',
      prompt: 'When demonstrating a soil sensor or mobile crop app in a village, what builds farmer trust fastest?',
      options: [
        'Hands-on live field demonstration on actual farm soil with clear step-by-step guidance',
        'Reading a 50-page legal contract',
        'Promising unrealistic instant double yield without data',
        'Skipping questions from farmers',
      ],
      correctIndex: 0,
    },
    {
      id: 'farm-3',
      prompt: 'Why should field executives collect accurate feedback after a crop advisory session?',
      options: [
        'To refine seasonal advisories and address local pest or irrigation challenges',
        'To fill blank forms arbitrarily',
        'To avoid revisiting the panchayat',
        'To replace soil testing',
      ],
      correctIndex: 0,
    },
    {
      id: 'farm-4',
      prompt: 'How should you communicate fertilizer or pesticide dosage recommendations?',
      options: [
        'Guess approximate amounts verbally',
        'Provide exact measured quantities per acre/hectare along with safety precautions',
        'Recommend maximum possible chemicals',
        'Avoid mentioning timing',
      ],
      correctIndex: 1,
    },
    {
      id: 'farm-5',
      prompt: 'If a farmer faces trouble registering on a digital Mandi or PM-KISAN portal, what should you do?',
      options: [
        'Tell them to travel to a metro city',
        'Patiently guide them through document upload and OTP verification step by step',
        'Charge unauthorized personal fees',
        'Close the ticket immediately',
      ],
      correctIndex: 1,
    },
  ],
  'solar panel installation basics': [
    {
      id: 'sol-1',
      prompt: 'In India (Northern Hemisphere), which direction should fixed solar PV panels generally face for maximum annual generation?',
      options: ['North', 'True South', 'Directly West at 90 degrees', 'Downward'],
      correctIndex: 1,
    },
    {
      id: 'sol-2',
      prompt: 'What is the function of a solar inverter in a rooftop or micro-grid PV system?',
      options: [
        'Converts Direct Current (DC) from solar panels into Alternating Current (AC) for appliances/grid',
        'Stores rainwater',
        'Cools the roof tiles',
        'Measures soil moisture',
      ],
      correctIndex: 0,
    },
    {
      id: 'sol-3',
      prompt: 'Why is proper earthing (grounding) mandatory in every solar installation?',
      options: [
        'To improve panel paint gloss',
        'To protect equipment and technicians from electrical faults and lightning surges',
        'To increase DC voltage above limits',
        'To eliminate mounting brackets',
      ],
      correctIndex: 1,
    },
    {
      id: 'sol-4',
      prompt: 'What happens to string output if even a small section of a solar panel is shaded by trees or poles?',
      options: [
        'Output increases automatically',
        'Energy generation drops sharply and hotspots can develop',
        'Nothing changes',
        'Battery capacity doubles',
      ],
      correctIndex: 1,
    },
    {
      id: 'sol-5',
      prompt: 'Which PPE and safety practice is essential when installing panels on a pitched roof?',
      options: [
        'Safety harness, insulated gloves, non-slip boots, and isolating DC switches',
        'Working barefoot during rain',
        'Touching live bare DC terminals',
        'Standing on glass panel surfaces',
      ],
      correctIndex: 0,
    },
  ],
  typescript: [
    {
      id: 'ts-1',
      prompt: 'What is the main advantage of TypeScript over plain JavaScript?',
      options: [
        'It replaces HTML in browsers',
        'Static type checking catches type bugs at compile time before code runs',
        'It removes the need for functions',
        'It disables asynchronous promises',
      ],
      correctIndex: 1,
    },
    {
      id: 'ts-2',
      prompt: 'Which keyword defines an object shape contract in TypeScript?',
      options: ['interface', 'schema', 'blueprint', 'struct'],
      correctIndex: 0,
    },
    {
      id: 'ts-3',
      prompt: 'How do you type an array of strings in TypeScript?',
      options: ['string{}', 'string[]', 'array<char>', 'list[string]'],
      correctIndex: 1,
    },
    {
      id: 'ts-4',
      prompt: 'What does placing "?" after a property name in a TypeScript interface mean?',
      options: [
        'The property is read-only',
        'The property is optional and may be undefined',
        'The property is encrypted',
        'The property accepts only numbers',
      ],
      correctIndex: 1,
    },
    {
      id: 'ts-5',
      prompt: 'Which TypeScript type is safer than "any" when a value type is not yet known?',
      options: ['void', 'never', 'unknown', 'null'],
      correctIndex: 2,
    },
  ],
  'linux basics': [
    {
      id: 'lin-1',
      prompt: 'Which Linux shell command lists files and directories in the current folder?',
      options: ['ls', 'cd', 'pwd', 'cat'],
      correctIndex: 0,
    },
    {
      id: 'lin-2',
      prompt: 'Which command displays the full path of your current working directory?',
      options: ['mkdir', 'pwd', 'chmod', 'grep'],
      correctIndex: 1,
    },
    {
      id: 'lin-3',
      prompt: 'Which command searches for text patterns inside files on Linux?',
      options: ['grep', 'touch', 'rmdir', 'ping'],
      correctIndex: 0,
    },
    {
      id: 'lin-4',
      prompt: 'What is the purpose of the chmod command in Linux?',
      options: [
        'Compress folders into zip archives',
        'Change read, write, and execute permissions on files or directories',
        'Reboot the server immediately',
        'Inspect network IP routes',
      ],
      correctIndex: 1,
    },
    {
      id: 'lin-5',
      prompt: 'Which command inspects active running processes and CPU/memory usage?',
      options: ['top', 'echo', 'mv', 'whoami'],
      correctIndex: 0,
    },
  ],
};

function resolveQuestionSet(skillName: string): SkillQuestionWithAnswer[] {
  const norm = normalizeSkill(skillName);

  if (QUESTION_BANK[norm]) {
    return QUESTION_BANK[norm];
  }

  // Alias matching to our authentic domain banks
  if (norm.includes('typescript')) return QUESTION_BANK['typescript'];
  if (norm.includes('linux') || norm.includes('shell')) return QUESTION_BANK['linux basics'];
  if (norm.includes('html') || norm.includes('css')) return QUESTION_BANK['html5 css3'];
  if (norm.includes('javascript') || norm === 'js') return QUESTION_BANK['javascript'];
  if (norm.includes('react')) return QUESTION_BANK['react'];
  if (norm.includes('python') || norm.includes('numpy') || norm.includes('machine learning')) return QUESTION_BANK['python'];
  if (norm.includes('sql') || norm.includes('database')) return QUESTION_BANK['sql'];
  if (norm.includes('git')) return QUESTION_BANK['git github'];
  if (norm.includes('responsive')) return QUESTION_BANK['responsive design'];
  if (norm.includes('rest') || norm.includes('api')) return QUESTION_BANK['rest apis'];
  if (norm.includes('data structure') || norm.includes('problem solving')) return QUESTION_BANK['data structures'];
  if (norm.includes('test') || norm.includes('bug') || norm.includes('jira') || norm.includes('attention')) {
    return QUESTION_BANK['manual testing concepts'];
  }
  if (norm.includes('excel') || norm.includes('ms office') || norm.includes('data entry')) {
    return QUESTION_BANK['ms office excel'];
  }
  if (norm.includes('kyc')) return QUESTION_BANK['kyc documentation'];
  if (norm.includes('financial') || norm.includes('banking')) return QUESTION_BANK['financial literacy'];
  if (norm.includes('farmer') || norm.includes('agricult')) return QUESTION_BANK['farmer communication'];
  if (norm.includes('solar') || norm.includes('electrical') || norm.includes('multimeter') || norm.includes('safety') || norm.includes('maintenance') || norm.includes('troubleshoot')) {
    return QUESTION_BANK['solar panel installation basics'];
  }
  if (norm.includes('computer') || norm.includes('internet') || norm.includes('smartphone') || norm.includes('form filling') || norm.includes('web')) {
    return QUESTION_BANK['basic computer operations'];
  }

  // Structured assessment fallback for any custom/field skill (e.g. GPS/GIS, Regional Communication)
  const cleanLabel = skillName.trim() || 'Core Competency';
  return [
    {
      id: `${norm}-1`,
      prompt: `In a workplace setting, what demonstrates verified proficiency in "${cleanLabel}"?`,
      options: [
        'Applying standard operating procedures accurately and documenting outcomes',
        'Guessing steps without verifying results',
        'Skipping quality checks to save time',
        'Copying unverified work from another project',
      ],
      correctIndex: 0,
    },
    {
      id: `${norm}-2`,
      prompt: `When encountering an unexpected issue while applying "${cleanLabel}", what is the best first step?`,
      options: [
        'Ignore the issue and proceed',
        'Diagnose the root cause systematically using checklists and logs',
        'Blame external tools immediately',
        'Delete recent records',
      ],
      correctIndex: 1,
    },
    {
      id: `${norm}-3`,
      prompt: `Why do employers require standardized verification for "${cleanLabel}" on rural fresher applications?`,
      options: [
        'To favor metro city colleges',
        'To confirm hands-on readiness regardless of college tier',
        'To reject all diploma holders',
        'To increase form length',
      ],
      correctIndex: 1,
    },
    {
      id: `${norm}-4`,
      prompt: `Which habit ensures consistent quality when executing "${cleanLabel}" tasks on the job?`,
      options: [
        'Reviewing outputs against requirements before final submission',
        'Avoiding supervisor feedback',
        'Working without clear requirements',
        'Ignoring safety or accuracy metrics',
      ],
      correctIndex: 0,
    },
    {
      id: `${norm}-5`,
      prompt: `How should you keep your "${cleanLabel}" competency up to date after onboarding?`,
      options: [
        'Stop learning after day one',
        'Practice real scenarios and complete certified refresher modules',
        'Avoid new tools completely',
        'Delegate every technical task',
      ],
      correctIndex: 1,
    },
  ];
}

export function getSkillTestQuestions(skillName: string): SkillQuestionWithAnswer[] {
  return resolveQuestionSet(skillName).map((q) => ({
    ...q,
    options: [...q.options],
  }));
}

export function stripQuestionAnswers(questions: SkillQuestionWithAnswer[]): SkillTestQuestion[] {
  return questions.map(({ id, prompt, options }) => ({
    id,
    prompt,
    options: [...options],
  }));
}

export interface GradeAttemptInput {
  questions: SkillQuestionWithAnswer[];
  answers: Record<string, number>;
  violationReason?: SkillTestViolationReason | null;
}

export interface GradeAttemptResult {
  correctCount: number;
  totalQuestions: number;
  scorePercent: number;
  passed: boolean;
  disqualified: boolean;
  violationReason: SkillTestViolationReason | null;
}

export function gradeSkillTestAttempt(input: GradeAttemptInput): GradeAttemptResult {
  const totalQuestions = input.questions.length;
  const violation = input.violationReason ?? null;
  const isCheatViolation = violation === 'tab_switch' || violation === 'window_blur';

  let correctCount = 0;
  for (const q of input.questions) {
    const selected = input.answers?.[q.id];
    if (typeof selected === 'number' && selected === q.correctIndex) {
      correctCount += 1;
    }
  }

  const scorePercent = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  if (isCheatViolation) {
    return {
      correctCount,
      totalQuestions,
      scorePercent,
      passed: false,
      disqualified: true,
      violationReason: violation,
    };
  }

  const passed = totalQuestions > 0 && scorePercent >= SKILL_TEST_PASS_PERCENT;
  return {
    correctCount,
    totalQuestions,
    scorePercent,
    passed,
    disqualified: false,
    violationReason: violation,
  };
}
