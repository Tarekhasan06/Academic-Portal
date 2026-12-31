import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  // Pages that were merged. Old links shared in the class group keep working.
  async redirects() {
    return [
      { source: "/assessments", destination: "/schedule", permanent: false },
      { source: "/calendar", destination: "/schedule#month", permanent: false },
      { source: "/notes", destination: "/files", permanent: false },
      { source: "/resources", destination: "/files#shared", permanent: false },
      { source: "/progress", destination: "/courses", permanent: false },
    ];
  },
};

export default nextConfig;
