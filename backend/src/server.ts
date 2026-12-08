// Must be the first import: services read process.env (e.g. JWT_SECRET) when their modules load.
import "dotenv/config";
import app from "./app";
import { connectDB } from "./config/database";

const PORT = process.env.PORT || 8000;

// Listen only once the DB is up: a second app.listen on the same port crashed with EADDRINUSE.
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`✅ Server is running on port: ${PORT}`);
    });
  })
  .catch((err) => {
    console.log("MONGO DB Connection failed !!! ", err);
    process.exit(1);
  });
