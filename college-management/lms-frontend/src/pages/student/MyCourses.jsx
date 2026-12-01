import CourseCatalogView from '../../components/CourseCatalogView';

function StudentMyCourses() {
  return (
    <CourseCatalogView
      title="Course Catalog"
      subtitle="Explore all courses available across departments and semesters."
      detailBasePath="/student/courses"
    />
  );
}

export default StudentMyCourses;
