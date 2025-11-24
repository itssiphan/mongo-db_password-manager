import express from 'express';
import cors from "cors"
import { MongoClient, ObjectId } from 'mongodb'
import dotenv from "dotenv";

const app = express();
const port = 3000;
app.use(express.json());
app.use(cors())
dotenv.config()

const url = process.env.MONGO_URL;
const client = new MongoClient(url);
const dbName = 'passman';

client.connect()
  .then(() => {
    const db = client.db(dbName);
    const collection = db.collection('passwords');
    console.log('Connected successfully to MongoDB');

    // Get all passwords
    app.get('/', (req, res) => {
      return collection.find({}).toArray()
        .then((data) => {
          console.log('Found passwords:', data.length);
          res.json({success: true, message: "Passwords retrieved successfully", data})
        })
        .catch((error) => {
          res.status(500).json({success: false, message: "Failed to fetch passwords", error: error.message})
        })
    });

    // Insert a password
    app.post('/', (req, res) => {
      let password = req.body
      return collection.insertOne(password)
        .then((data) => {
          console.log('Password inserted:', password);
          res.json({success: true, message: "Password saved successfully", data: {...password, _id: data.insertedId}})
        })
        .catch((error) => {
          res.status(500).json({success: false, message: "Failed to save password", error: error.message})
        })
    });

    // Edit a password
    app.put("/edit-password", (req, res) => {
      let { _id, ...rest } = req.body
      return collection.findOneAndUpdate({ _id: new ObjectId(_id) }, { $set: { ...rest } }, { returnDocument: "after" })
        .then((data) => {
          console.log("Password edited:", data)
          return res.json({success: true, message: "Password edited successfully", data})
        })
        .catch((error) => {
          res.status(500).json({success: false, message: "Failed to clear passwords", error: error.message})
        })
    });

    // Delete all passwords
    app.delete('/clear-database', (req, res) => {
      return collection.deleteMany({})
        .then((data) => {
          console.log('All passwords deleted:',data);
          return res.json({success: true, message: "All passwords cleared successfully", data})
        })
        .catch((error) => {
          res.status(500).json({success: false, message: "Failed to clear passwords", error: error.message})
        })
    });

    // Delete a password
    app.delete('/password-delete/:id', (req, res) => {
      let id = req.params.id
      return collection.deleteOne({_id: new ObjectId(id)})
      .then((data) => {
          console.log('Passwords deleted:', data);
          return res.json({message: "success", data: data})
        })
        .catch((error) => {
          res.status(500).json({success: false, message: "Failed to clear passwords", error: error.message})
        })
    });

    app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });
  })
  .catch((error) => {
    console.log("Server start failed:", error);
  });