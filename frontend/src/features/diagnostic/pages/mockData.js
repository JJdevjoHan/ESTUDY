// Mock data for the diagnostic test.
// Structure follows the ERD: Subject -> Subtopic -> Questions (+ one LearningMaterial per subtopic).
// q(text, choices, correctIndex) is just a shortcut to keep this file short.
const q = (text, choices, answer) => ({ text, choices, answer });

export const program = "BSIT";

export const subjects = [
  {
    subjectCode: "JAVA101",
    subjectName: "Java Programming",
    subtopics: [
      {
        name: "OOP",
        material: { title: "Java OOP basics", url: "https://www.w3schools.com/java/java_oop.asp" },
        questions: [
          q("Which keyword is used to inherit a class in Java?", ["extends", "implements", "inherits", "super"], 0),
          q("A subclass method with the same signature as its parent's method is called?", ["Overloading", "Overriding", "Encapsulation", "Abstraction"], 1),
        ],
      },
      {
        name: "Loops and Control Flow",
        material: { title: "Java loops", url: "https://www.w3schools.com/java/java_for_loop.asp" },
        questions: [
          q("How many times does for (int i = 0; i < 3; i++) run its body?", ["2", "3", "4", "Forever"], 1),
          q("Which statement exits a loop immediately?", ["continue", "break", "skip", "pass"], 1),
        ],
      },
      {
        name: "Arrays and Collections",
        material: { title: "Java collections", url: "https://www.w3schools.com/java/java_hashset.asp" },
        questions: [
          q("Which collection does not allow duplicate elements?", ["ArrayList", "LinkedList", "HashSet", "Vector"], 2),
          q("What is the index of the first element of a Java array?", ["0", "1", "-1", "It depends"], 0),
        ],
      },
    ],
  },
  {
    subjectCode: "REACT101",
    subjectName: "React JS",
    subtopics: [
      {
        name: "useState and useEffect",
        material: { title: "React hooks", url: "https://react.dev/learn/state-a-components-memory" },
        questions: [
          q("Which hook stores a value and re-renders the component when it changes?", ["useRef", "useState", "useMemo", "useContext"], 1),
          q("An effect with an empty dependency array [] runs...", ["On every render", "Only after the first render", "Never", "Only on unmount"], 1),
        ],
      },
      {
        name: "Props and Components",
        material: { title: "Passing props", url: "https://react.dev/learn/passing-props-to-a-component" },
        questions: [
          q("How does a parent pass data to a child component?", ["State", "Props", "Refs", "Keys"], 1),
          q("A React component name must start with...", ["A lowercase letter", "An uppercase letter", "A number", "An underscore"], 1),
        ],
      },
      {
        name: "Routing and API",
        material: { title: "React Router tutorial", url: "https://reactrouter.com/start/declarative/installation" },
        questions: [
          q("Which React Router component links to a page without a full reload?", ["<a>", "<Link>", "<Route>", "<Outlet>"], 1),
          q("Which HTTP method is normally used to create a new record in a REST API?", ["GET", "POST", "DELETE", "HEAD"], 1),
        ],
      },
    ],
  },
  {
    subjectCode: "IM101",
    subjectName: "Information Management (SQL)",
    subtopics: [
      {
        name: "Joins",
        material: { title: "SQL joins", url: "https://www.w3schools.com/sql/sql_join.asp" },
        questions: [
          q("Which join returns only rows with matching values in both tables?", ["LEFT JOIN", "INNER JOIN", "FULL JOIN", "CROSS JOIN"], 1),
          q("Which join keeps all rows from the left table, even without a match?", ["INNER JOIN", "RIGHT JOIN", "LEFT JOIN", "CROSS JOIN"], 2),
        ],
      },
      {
        name: "Normalization",
        material: { title: "SQL tutorial", url: "https://www.w3schools.com/sql/" },
        questions: [
          q("Which normal form requires every column to hold atomic (single) values?", ["1NF", "2NF", "3NF", "BCNF"], 0),
          q("Normalization mainly helps to...", ["Increase redundancy", "Reduce data redundancy", "Slow down queries", "Remove primary keys"], 1),
        ],
      },
      {
        name: "Aggregates",
        material: { title: "SQL aggregate functions", url: "https://www.w3schools.com/sql/sql_count_avg_sum.asp" },
        questions: [
          q("Which function counts the number of rows?", ["SUM", "COUNT", "AVG", "MAX"], 1),
          q("Which clause filters groups after GROUP BY?", ["WHERE", "HAVING", "ORDER BY", "LIMIT"], 1),
        ],
      },
    ],
  },
  {
    subjectCode: "DA101",
    subjectName: "Data Analytics",
    subtopics: [
      {
        name: "Descriptive Statistics",
        material: { title: "Pandas getting started", url: "https://pandas.pydata.org/docs/getting_started/index.html" },
        questions: [
          q("Which measure is the middle value of a sorted dataset?", ["Mean", "Median", "Mode", "Range"], 1),
          q("Which measure is most affected by extreme outliers?", ["Median", "Mode", "Mean", "Quartile"], 2),
        ],
      },
      {
        name: "Data Cleaning",
        material: { title: "Pandas getting started", url: "https://pandas.pydata.org/docs/getting_started/index.html" },
        questions: [
          q("A common way to handle missing values is to...", ["Ignore them always", "Fill or remove them", "Multiply them", "Sort them"], 1),
          q("Removing repeated rows from a dataset is called...", ["Deduplication", "Aggregation", "Joining", "Pivoting"], 0),
        ],
      },
      {
        name: "Visualization",
        material: { title: "Pandas getting started", url: "https://pandas.pydata.org/docs/getting_started/index.html" },
        questions: [
          q("Which chart best shows a trend over time?", ["Pie chart", "Line chart", "Histogram", "Box plot"], 1),
          q("Which chart shows the relationship between two numeric variables?", ["Pie chart", "Bar chart", "Scatter plot", "Table"], 2),
        ],
      },
    ],
  },
];