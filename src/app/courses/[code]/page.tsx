import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseView } from "@/components/portal/CourseView";
import { WINTER_2026_COURSES, findCourseInfo } from "@/lib/utils";

type Props = { params: Promise<{ code: string }> };

export function generateStaticParams() {
  return WINTER_2026_COURSES.map((c) => ({ code: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = findCourseInfo(decodeURIComponent((await params).code));
  return { title: course ? `${course.name} (${course.code})` : "Course not found" };
}

export default async function CoursePage({ params }: Props) {
  const course = findCourseInfo(decodeURIComponent((await params).code));
  if (!course) notFound();
  return <CourseView course={course} />;
}
