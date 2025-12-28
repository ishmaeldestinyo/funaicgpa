  import React, { JSX, useState } from "react";
  import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    Alert,
    ScrollView,
  } from "react-native";
  import { SafeAreaView } from "react-native-safe-area-context";

  interface Course {
    id: string;
    code: string;
    score: number;
    unit: number;
    grade: string;
    total: number;
  }

  export default function App(): JSX.Element {
    const [courseCode, setCourseCode] = useState<string>("");
    const [score, setScore] = useState<string>("");
    const [unit, setUnit] = useState<string>("");
    const [courses, setCourses] = useState<Course[]>([]);
    const [editingId, setEditingId] = useState<string | null>(null);

    const getGrade = (score: number): string => {
      if (score >= 70) return "A";
      if (score >= 60) return "B";
      if (score >= 50) return "C";
      if (score >= 40) return "D";
      if (score >= 35) return "E";
      return "F";
    };

    const gradePoint = (grade: string): number => {
      switch (grade) {
        case "A":
          return 5;
        case "B":
          return 4;
        case "C":
          return 3;
        case "D":
          return 2;
        case "E":
          return 1;
        default:
          return 0;
      }
    };

    const addOrEditCourse = () => {
      const s = parseFloat(score);
      const u = parseFloat(unit);

      if (!courseCode || isNaN(s) || isNaN(u)) return;

      const grade = getGrade(s);
      const gp = gradePoint(grade);

      if (editingId) {
        // Edit existing course
        setCourses((prev) =>
          prev.map((c) =>
            c.id === editingId
              ? { ...c, code: courseCode, score: s, unit: u, grade, total: gp * u }
              : c
          )
        );
        setEditingId(null);
      } else {
        // Add new course
        const newCourse: Course = {
          id: Date.now().toString(),
          code: courseCode,
          score: s,
          unit: u,
          grade,
          total: gp * u,
        };
        setCourses((prev) => [...prev, newCourse]);
      }

      setCourseCode("");
      setScore("");
      setUnit("");
    };

    const deleteCourse = (id: string) => {
      Alert.alert("Delete Course", "Are you sure you want to delete this course?", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => setCourses(courses.filter((c) => c.id !== id)),
        },
      ]);
    };

    const editCourse = (course: Course) => {
      setCourseCode(course.code);
      setScore(course.score.toString());
      setUnit(course.unit.toString());
      setEditingId(course.id);
    };

    const totalUnits = courses.reduce((sum, c) => sum + c.unit, 0);
    const totalGP = courses.reduce((sum, c) => sum + c.total, 0);
    const CGPA = totalUnits > 0 ? (totalGP / totalUnits).toFixed(2) : "0.00";

    return (
      <SafeAreaView style={styles.container}>
        <ScrollView>
          <Text style={styles.appName}>FU9 CGPA</Text>

          <TextInput
            style={styles.input}
            placeholder="Course Code (e.g., MTH101)"
            value={courseCode}
            onChangeText={setCourseCode}
          />

          <TextInput
            style={styles.input}
            placeholder="Score (e.g., 67)"
            value={score}
            onChangeText={setScore}
            keyboardType="numeric"
          />

          <TextInput
            style={styles.input}
            placeholder="Credit Unit (1,2,3)"
            value={unit}
            onChangeText={setUnit}
            keyboardType="numeric"
          />

          <TouchableOpacity style={styles.btn} onPress={addOrEditCourse}>
            <Text style={styles.btnText}>{editingId ? "Update Course" : "Add Course"}</Text>
          </TouchableOpacity>

          <FlatList<Course>
            data={courses}
            keyExtractor={(item) => item.id}
            style={{ marginTop: 20 }}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <Text style={styles.rowItem}>{item.code}</Text>
                <Text style={styles.rowItem}>{item.grade}</Text>
                <Text style={styles.rowItem}>{item.unit} CU</Text>
                <Text style={styles.rowItem}>{item.total} pts</Text>
                <View style={{ flexDirection: "row" }}>
                  <TouchableOpacity onPress={() => editCourse(item)}>
                    <Text style={styles.icon}>📝</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => deleteCourse(item.id)}
                    style={{ marginLeft: 10 }}
                  >
                    <Text style={styles.icon}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />

          <View style={styles.summary}>
            <Text style={styles.summaryText}>Total Credit Units: {totalUnits}</Text>
            <Text style={styles.summaryText}>Total Grade Points: {totalGP}</Text>
            <Text style={styles.summaryText}>CGPA: {CGPA}</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const styles = StyleSheet.create({
    container: { padding: 20, flex: 1, backgroundColor: "#fff" },
    appName: { fontSize: 28, fontWeight: "bold", textAlign: "center", marginBottom: 15 },
    policyContainer: { backgroundColor: "#f0f0f0", padding: 12, borderRadius: 8, marginBottom: 15 },
    policyTitle: { fontWeight: "bold", fontSize: 16, marginBottom: 5 },
    policyText: { fontSize: 14, color: "#555", marginBottom: 3 },
    input: {
      borderWidth: 1,
      borderColor: "#ccc",
      borderRadius: 8,
      padding: 10,
      marginBottom: 10,
    },
    btn: {
      backgroundColor: "black",
      padding: 12,
      borderRadius: 8,
      alignItems: "center",
    },
    btnText: { color: "white", fontWeight: "600" },
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      backgroundColor: "#f6f6f6",
      padding: 12,
      borderRadius: 8,
      marginBottom: 6,
      alignItems: "center",
    },
    rowItem: { width: "20%", fontWeight: "600" },
    icon: { fontSize: 18 },
    summary: {
      marginTop: 30,
      padding: 15,
      backgroundColor: "#eaeaea",
      borderRadius: 10,
    },
    summaryText: { fontSize: 16, fontWeight: "700", marginBottom: 5 },
  });
