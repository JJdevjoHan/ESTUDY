package com.csit321G3.powertres.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.csit321G3.powertres.material.entity.LearningMaterialEntity;
import com.csit321G3.powertres.material.repository.LearningMaterialRepository;

@Component
public class MaterialSeeder implements CommandLineRunner {

    private final LearningMaterialRepository materials;

    public MaterialSeeder(LearningMaterialRepository materials) {
        this.materials = materials;
    }

    @Override
    public void run(String... args) {
        if (materials.count() > 0) {
            return;
        }

        add("Algebra: linear equations", "Equations with variables on both sides", "Video",
                "https://www.khanacademy.org/math/algebra/x2f8bb11595b61c86:solve-equations-inequalities/x2f8bb11595b61c86:linear-equations-variables-both-sides/v/equations-3");
        add("Algebra: linear equations", "Practice: equations with variables on both sides", "Quiz",
                "https://www.khanacademy.org/math/in-eighth-grade-math/linear-equations-one-variable/solving-equations-variable-both-sides/e/linear_equations_3");

        add("Algebra: factoring", "Factoring a difference of squares", "Document",
                "https://en.khanacademy.org/math/algebra/polynomial-factorization/factoring-quadratics-diff-of-squares/a/factoring-quadratics-difference-of-squares");
        add("Algebra: factoring", "Practice: difference of squares", "Quiz",
                "https://www.khanacademy.org/math/algebra/x2f8bb11595b61c86:quadratics-multiplying-factoring/x2f8bb11595b61c86:factor-difference-squares/e/factoring_difference_of_squares_2");

        add("Algebra: quadratic equations", "Solving quadratic equations by factoring", "Document",
                "https://en.khanacademy.org/math/algebra/x2f8bb11595b61c86:quadratic-functions-equations/x2f8bb11595b61c86:quadratics-solve-factoring/a/solving-quadratic-equations-by-factoring");
        add("Algebra: quadratic equations", "Example: solving a quadratic by factoring", "Video",
                "https://en.khanacademy.org/math/get-ready-for-algebra-ii/x6e4201668896ef07:get-ready-for-equations/x6e4201668896ef07:solving-quadratics-by-factoring/v/example-1-solving-a-quadratic-equation-by-factoring");

        add("Arithmetic: fractions", "Adding fractions with unlike denominators", "Video",
                "https://www.khanacademy.org/math/cc-fifth-grade-math/imp-fractions-3/imp-adding-and-subtracting-fractions-with-unlike-denominators/v/adding-fractions-with-unlike-denominators-introduction");
        add("Arithmetic: fractions", "Practice: add fractions with unlike denominators", "Quiz",
                "https://www.khanacademy.org/math/pre-algebra/fractions-pre-alg/fractions-unlike-denom-pre-alg/e/adding_fractions");

        add("Geometry: area", "Area of a circle", "Video",
                "https://en.khanacademy.org/math/geometry/hs-geo-foundations/hs-geo-area/v/area-of-a-circle");
        add("Geometry: area", "Area of circles review", "Document",
                "https://www.khanacademy.org/math/basic-geo/x7fa91416:circles-cylinders-cones-and-spheres/x7fa91416:area-and-circumference-of-circles/a/area-of-circles-review");

        add("Algebra: exponents", "Exponent properties review", "Document",
                "https://www.khanacademy.org/math/pre-algebra/pre-algebra-exponents-radicals/pre-algebra-exponent-properties/a/exponent-properties-review");
        add("Algebra: exponents", "Practice: powers of powers", "Quiz",
                "https://www.khanacademy.org/math/in-class-9-math-foundation/x6e1f683b39f990be:exponents-and-powers/x6e1f683b39f990be:properties-of-exponents/e/powers-of-powers");

        add("Trigonometry: special angles", "Special right triangles review", "Document",
                "https://www.khanacademy.org/math/geometry/hs-geo-trig/hs-geo-special-right-triangles/a/special-right-triangles-review");
        add("Trigonometry: special angles", "Cosine, sine and tangent of special angles", "Video",
                "https://en.khanacademy.org/math/trigonometry/unit-circle-trig-func/xfefa5515:special-trigonometric-values-in-the-first-quadrant/v/cosine-sine-and-tangent-of-6-and-3");

        add("Statistics: mean", "Mean, median, and mode review", "Document",
                "https://www.khanacademy.org/math/statistics-probability/describing-relationships-quantitative-data/quantitative-data/mean-median-and-mode/a/mean-median-and-mode-review");
        add("Statistics: mean", "Statistics intro: mean, median and mode", "Video",
                "https://www.khanacademy.org/math/cc-sixth-grade-math/cc-6th-data-statistics/mean-and-median/v/statistics-intro-mean-median-and-mode");

        add("Algebra: systems of equations", "Elimination strategies", "Video",
                "https://www.khanacademy.org/math/algebra/x2f8bb11595b61c86:systems-of-equations/x2f8bb11595b61c86:solving-systems-elimination/v/elimination-strategies");
        add("Algebra: systems of equations", "Practice: systems of equations with elimination", "Quiz",
                "https://www.khanacademy.org/math/algebra/systems-of-linear-equations/equivalent-systems-of-equations/e/systems_of_equations_with_elimination_0.5");
    }

    private void add(String topic, String title, String type, String url) {
        LearningMaterialEntity m = new LearningMaterialEntity();
        m.setSubject("Mathematics");
        m.setTopic(topic);
        m.setTitle(title);
        m.setContentType(type);
        m.setResourceUrl(url);
        materials.save(m);
    }
}