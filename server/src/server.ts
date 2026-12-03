
import app from "./app";

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`DriveFlow API running on port ${PORT}`);
});
