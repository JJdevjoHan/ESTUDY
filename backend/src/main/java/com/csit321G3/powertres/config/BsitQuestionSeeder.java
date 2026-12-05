package com.csit321G3.powertres.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.csit321G3.powertres.question.entity.QuestionEntity;
import com.csit321G3.powertres.question.repository.QuestionRepository;


@Component
public class BsitQuestionSeeder implements CommandLineRunner {

    private final QuestionRepository questions;

    public BsitQuestionSeeder(QuestionRepository questions) {
        this.questions = questions;
    }

    @Override
    public void run(String... args) {
        if (!questions.findBySubject("Java Programming").isEmpty()) {
            return;
        }

        String java = "Java Programming";
        add(java, "OOP", "Which keyword is used to inherit a class in Java?", "a",
                "extends", "implements", "inherits", "super");
        add(java, "OOP", "A subclass method with the same signature as its parent's method is called?", "b",
                "Overloading", "Overriding", "Encapsulation", "Abstraction");
        add(java, "OOP", "Which keyword creates an object from a class?", "a",
                "new", "create", "object", "make");

        add(java, "Loops and Control Flow", "How many times does for (int i = 0; i < 3; i++) run its body?", "b",
                "2", "3", "4", "Forever");
        add(java, "Loops and Control Flow", "Which statement exits a loop immediately?", "b",
                "continue", "break", "skip", "pass");
        add(java, "Loops and Control Flow", "Which loop always runs its body at least once?", "c",
                "for", "while", "do-while", "for-each");

        add(java, "Arrays and Collections", "Which collection does not allow duplicate elements?", "c",
                "ArrayList", "LinkedList", "HashSet", "Vector");
        add(java, "Arrays and Collections", "What is the index of the first element of a Java array?", "a",
                "0", "1", "-1", "It depends");
        add(java, "Arrays and Collections", "Which method returns the number of elements in an ArrayList?", "b",
                "length()", "size()", "count()", "total()");

        //reactjs
        String react = "React JS";
        add(react, "useState and useEffect", "Which hook stores a value and re-renders the component when it changes?", "b",
                "useRef", "useState", "useMemo", "useContext");
        add(react, "useState and useEffect", "An effect with an empty dependency array [] runs...", "b",
                "On every render", "Only after the first render", "Never", "Only on unmount");
        add(react, "useState and useEffect", "What does the setter function returned by useState do?", "a",
                "Updates the value and re-renders", "Deletes the component", "Calls an API", "Reloads the page");

        add(react, "Props and Components", "How does a parent pass data to a child component?", "b",
                "State", "Props", "Refs", "Keys");
        add(react, "Props and Components", "A React component name must start with...", "b",
                "A lowercase letter", "An uppercase letter", "A number", "An underscore");
        add(react, "Props and Components", "Can a child component change the props it receives?", "b",
                "Yes, always", "No, props are read-only", "Only with useEffect", "Only in the browser console");

        add(react, "Routing and API", "Which React Router component links to a page without a full reload?", "b",
                "<a>", "<Link>", "<Route>", "<Outlet>");
        add(react, "Routing and API", "Which HTTP method is normally used to create a new record in a REST API?", "b",
                "GET", "POST", "DELETE", "HEAD");
        add(react, "Routing and API", "Which hook gives you a function to change pages in code?", "b",
                "useLocation", "useNavigate", "useParams", "useEffect");

        // ----- Information Management (SQL) -----
        String sql = "Information Management (SQL)";
        add(sql, "Joins", "Which join returns only rows with matching values in both tables?", "b",
                "LEFT JOIN", "INNER JOIN", "FULL JOIN", "CROSS JOIN");
        add(sql, "Joins", "Which join keeps all rows from the left table, even without a match?", "c",
                "INNER JOIN", "RIGHT JOIN", "LEFT JOIN", "CROSS JOIN");
        add(sql, "Joins", "In a join, what does the ON clause define?", "b",
                "The sort order", "The join condition", "The columns to display", "The table name");

        add(sql, "Normalization", "Which normal form requires every column to hold atomic (single) values?", "a",
                "1NF", "2NF", "3NF", "BCNF");
        add(sql, "Normalization", "Normalization mainly helps to...", "b",
                "Increase redundancy", "Reduce data redundancy", "Slow down queries", "Remove primary keys");
        add(sql, "Normalization", "Which normal form removes partial dependencies on a composite key?", "b",
                "1NF", "2NF", "3NF", "BCNF");

        add(sql, "Aggregates", "Which function counts the number of rows?", "b",
                "SUM", "COUNT", "AVG", "MAX");
        add(sql, "Aggregates", "Which clause filters groups after GROUP BY?", "b",
                "WHERE", "HAVING", "ORDER BY", "LIMIT");
        add(sql, "Aggregates", "Which function returns the highest value in a column?", "b",
                "MIN", "MAX", "TOP", "SUM");

        // ----- Data Analytics -----
        String da = "Data Analytics";
        add(da, "Descriptive Statistics", "Which measure is the middle value of a sorted dataset?", "b",
                "Mean", "Median", "Mode", "Range");
        add(da, "Descriptive Statistics", "Which measure is most affected by extreme outliers?", "c",
                "Median", "Mode", "Mean", "Quartile");
        add(da, "Descriptive Statistics", "What does the range of a dataset measure?", "b",
                "The most frequent value", "The difference between the highest and lowest value",
                "The middle value", "The average");

        add(da, "Data Cleaning", "A common way to handle missing values is to...", "b",
                "Ignore them always", "Fill or remove them", "Multiply them", "Sort them");
        add(da, "Data Cleaning", "Removing repeated rows from a dataset is called...", "a",
                "Deduplication", "Aggregation", "Joining", "Pivoting");
        add(da, "Data Cleaning", "A value far outside the normal pattern of the data is called...", "b",
                "A median", "An outlier", "An index", "A quartile");

        add(da, "Visualization", "Which chart best shows a trend over time?", "b",
                "Pie chart", "Line chart", "Histogram", "Box plot");
        add(da, "Visualization", "Which chart shows the relationship between two numeric variables?", "c",
                "Pie chart", "Bar chart", "Scatter plot", "Table");
        add(da, "Visualization", "Which chart shows how values are distributed across ranges (bins)?", "b",
                "Pie chart", "Histogram", "Line chart", "Scatter plot");
    }

    private void add(String subject, String topic, String text, String correct,
                     String a, String b, String c, String d) {
        QuestionEntity q = new QuestionEntity();
        q.setSubject(subject);
        q.setTopic(topic);
        q.setText(text);
        q.setCorrectOption(correct);
        q.setOptionA(a);
        q.setOptionB(b);
        q.setOptionC(c);
        q.setOptionD(d);
        questions.save(q);
    }
}