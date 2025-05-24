require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || 3000;

//middleware
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("server is successfully running....");
});

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster1.f5bgttz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    const plantColl = client.db("plantDB").collection("plants")

    app.get('/all-plants', async(req, res) => {
        const { searchPharams } = req.query;
        console.log(searchPharams);
        let query = {};
        if(searchPharams){
           query = { careLevel: searchPharams}
        }
        const result = await plantColl.find(query).toArray();
        res.send(result)
    })

    app.get("/recent-plants", async (req, res) => {

      const result = await plantColl
        .find()
        .sort({ plantAddedAt: -1 })
        .limit(8)
        .toArray();

      res.send(result);
    })

    app.get('/my-plants/:email', async(req, res) => {
        const query = {
          userEmail: req.params.email
        };
       const result = await plantColl.find(query).toArray();
       res.send(result)
    })


    app.post('/plants', async(req, res) => {
        const formData = {
            ...req.body,
            plantAddedAt: new Date()
        }
        const result = await plantColl.insertOne(formData);
        res.send(result)
    })

    app.get('/all-plants/:id', async(req, res) => {
        const query = {
            _id: new ObjectId(req.params.id)
        }

        const result = await plantColl.findOne(query);
        res.send(result)
    })


    //update a specific data 
    app.put('/my-plant/:id', async(req, res) => {

        const filter = { _id: new ObjectId(req.params.id) }
        const result = await plantColl.updateOne(filter, {
          $set: { ...req.body, lastUpdatedDate: new Date() },
        });
        res.send(result)
    })

    //delete a specific data 
    app.delete('/my-plants/:id', async(req, res) => {
        const result = await plantColl.deleteOne({ _id: new ObjectId(req.params.id)});

        res.send(result)
    })

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.listen(port, () => {
  console.log(`server is running on port: ${port}`);
});
