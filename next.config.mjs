/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      // (maks. 5 foto x 5 MB sekali unggah, ditambah isian formulir).
      bodySizeLimit: "27mb",
    },
  },
};

export default nextConfig;
