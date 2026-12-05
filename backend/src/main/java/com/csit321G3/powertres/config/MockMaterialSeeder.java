package com.csit321G3.powertres.config;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import com.csit321G3.powertres.material.entity.LearningMaterialEntity;
import com.csit321G3.powertres.material.repository.LearningMaterialRepository;

@Component
public class MockMaterialSeeder implements CommandLineRunner {

    private final LearningMaterialRepository materials;

    public MockMaterialSeeder(LearningMaterialRepository materials) {
        this.materials = materials;
    }

    @Override
    public void run(String... args) {
        if (!materials.findByTopicIn(List.of("Joins")).isEmpty()) {
            return;
        }

        String javaQuiz = "https://www.w3schools.com/quiztest/quiztest.asp?qtest=JAVA";
        String reactQuiz = "https://www.w3schools.com/quiztest/quiztest.asp?qtest=REACT";
        String sqlQuiz = "https://www.w3schools.com/quiztest/quiztest.asp?qtest=SQL";
        String pandasQuiz = "https://www.w3schools.com/quiztest/quiztest.asp?qtest=PANDAS";

        //java
        add("Java Programming", "OOP", "Java OOP basics", "Document",
                "https://www.w3schools.com/java/java_oop.asp");
        add("Java Programming", "OOP", "Practice: Java quiz", "Quiz", javaQuiz);

        add("Java Programming", "Loops and Control Flow", "Java for loops", "Document",
                "https://www.w3schools.com/java/java_for_loop.asp");
        add("Java Programming", "Loops and Control Flow", "Practice: Java quiz", "Quiz", javaQuiz);

        add("Java Programming", "Arrays and Collections", "Java HashSet", "Document",
                "https://www.w3schools.com/java/java_hashset.asp");
        add("Java Programming", "Arrays and Collections", "Practice: Java quiz", "Quiz", javaQuiz);

        //reactjs
        add("React JS", "useState and useEffect", "State: a component's memory", "Document",
                "https://react.dev/learn/state-a-components-memory");
        add("React JS", "useState and useEffect", "Practice: React quiz", "Quiz", reactQuiz);

        add("React JS", "Props and Components", "Passing props to a component", "Document",
                "https://react.dev/learn/passing-props-to-a-component");
        add("React JS", "Props and Components", "Practice: React quiz", "Quiz", reactQuiz);

        add("React JS", "Routing and API", "React Router installation", "Document",
                "https://reactrouter.com/start/declarative/installation");
        add("React JS", "Routing and API", "Practice: React quiz", "Quiz", reactQuiz);

        //im
        add("Information Management (SQL)", "Joins", "SQL joins", "Document",
                "https://www.w3schools.com/sql/sql_join.asp");
        add("Information Management (SQL)", "Joins", "Practice: SQL quiz", "Quiz", sqlQuiz);

        add("Information Management (SQL)", "Normalization", "Database normalization basics", "Document",
                "https://learn.microsoft.com/en-us/office/troubleshoot/access/database-normalization-description");
        add("Information Management (SQL)", "Normalization", "Practice: SQL quiz", "Quiz", sqlQuiz);

        add("Information Management (SQL)", "Aggregates", "SQL COUNT, AVG and SUM", "Document",
                "https://www.w3schools.com/sql/sql_count_avg_sum.asp");
        add("Information Management (SQL)", "Aggregates", "Practice: SQL quiz", "Quiz", sqlQuiz);

        // ----- Data Analytics -----
        add("Data Analytics", "Descriptive Statistics", "How to calculate summary statistics", "Document",
                "https://pandas.pydata.org/docs/getting_started/intro_tutorials/06_calculate_statistics.html");
        add("Data Analytics", "Descriptive Statistics", "Practice: Pandas quiz", "Quiz", pandasQuiz);

        add("Data Analytics", "Data Cleaning", "Pandas data cleaning", "Document",
                "https://www.w3schools.com/python/pandas/pandas_cleaning.asp");
        add("Data Analytics", "Data Cleaning", "Practice: Pandas quiz", "Quiz", pandasQuiz);

        add("Data Analytics", "Visualization", "How to create plots in pandas", "Document",
                "https://pandas.pydata.org/docs/getting_started/intro_tutorials/04_plotting.html");
        add("Data Analytics", "Visualization", "Practice: Pandas quiz", "Quiz", pandasQuiz);
    }

    private void add(String subject, String topic, String title, String type, String url) {
        LearningMaterialEntity m = new LearningMaterialEntity();
        m.setSubject(subject);
        m.setTopic(topic);
        m.setTitle(title);
        m.setContentType(type);
        m.setResourceUrl(url);
        materials.save(m);
    }
}