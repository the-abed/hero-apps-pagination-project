//Definition & imports
const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const app = express();

// Middlewares
require("dotenv").config();
app.use(cors());
app.use(express.json());

app.use(async (req, res, next) => {
  console.log(
    `⚡ ${req.method} - ${req.path} from ${
      req.host
    } at ⌛ ${new Date().toLocaleString()}`
  );
  next();
});

//ports & clients
const port = process.env.PORT || 5000;
const uri = process.env.URI;
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

//listeners
client
  .connect()
  .then(() => {
    app.listen(port, () => {
      console.log(`Hero Apps Server listening ${port}`);
      console.log(`Hero Apps Server Connected with DB`);
    });
  })
  .catch((err) => {
    console.log(err);
  });

//DB & collections
const database = client.db("heroAppsDB");
const appsCollection = database.collection("apps");

//Apps Route

// Get paginated list of apps
app.get("/apps", async (req, res) => {
  try {
    // Extract query parameters from URL (?limit=10&skip=0&sort=size&order=desc&search=abc)
    const {
      limit = 0,   // how many items to return
      skip = 0,    // how many items to skip before returning next results
      sort = "size", // default sort field
      order = "desc", // asc = small→big, desc = big→small
      search = "",   // search filter
    } = req.query;

    // Convert incoming limit/skip strings → numbers
    const limitNum = Number(limit);
    const skipNum = Number(skip);

    // Prepare MongoDB sort object: { size: -1 } OR { name: 1 }
    const sortOption = {};
    sortOption[sort] = order === "asc" ? 1 : -1;

    // Build search query object
    // If search text exists → search by title using regex (case-insensitive)
    let query = {};
    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    // Find apps with:
    // 1) query filter (search)
    // 2) sorting
    // 3) pagination (limit + skip)
    // 4) exclude some fields (project removes fields)
    const apps = await appsCollection
      .find(query)
      .sort(sortOption)
      .limit(limitNum)
      .skip(skipNum)
      .project({ description: 0, ratings: 0 }) // remove description + ratings
      .toArray();

    // Count how many *total* documents match query (needed for pagination)
    const count = await appsCollection.countDocuments(query);

    // Send response to client
    res.send({
      apps,      // filtered + sorted + paginated data
      total: count, // total number of matching docs
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});



app.get("/apps/:id", async (req, res) => {
  try {
    const appId = req.params.id;

    if (appId.length != 24) {
      res.status(400).json({ error: "Invalid ID" });
      return;
    }
    const query = new ObjectId(appId);
    const app = await appsCollection.findOne({ _id: query });
    res.json(app);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Basic routes
app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Hero Apps Server" });
});
//404
app.all(/.*/, (req, res) => {
  res.status(404).json({
    status: 404,
    error: "API not found",
  });
});
