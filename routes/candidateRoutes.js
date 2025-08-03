const express = require("express");
const router = express.Router();
const User = require("../models/user");
const Candidate = require("../models/candidate");
const { jwtAuthMiddleware, generateToken } = require("../jwt");

const checkAdminRoute = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (user.role === "admin") {
      return true;
    }
  } catch (error) {
    return false;
  }
};

//post route to add a new candidate
router.post("/", jwtAuthMiddleware, async (req, res) => {
  try {
    //check if user is admin
    if (!(await checkAdminRoute(req.user.id)))
      return res.status(403).json({ error: "user has no admin role" });

    const data = req.body;
    const newCandidate = new Candidate(data);

    //save the new candidate to the database
    const response = await newCandidate.save();
    console.log("data saved");
    res.status(200).json({ response: response });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

//update candidate
router.put("/:candidateID", jwtAuthMiddleware, async (req, res) => {
  try {
    //check if user is admin
    if (!(await checkAdminRoute(req.user.id))) {
      return res.status(403).json({ error: "user has no admin role" });
    }

    const candidateID = req.params.candidateID;
    const updatedcandidateData = req.body;

    const response = await Candidate.findByIdAndUpdate(
      candidateID,
      updatedcandidateData,
      { new: true, runValidators: true }
    );

    if (!response) {
      return res.status(401).json({ error: "Candidate not found" });
    }
    console.log("Candidate updated");
    res.status(200).json({ response: response });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

//delete candidate
router.delete("/:candidateID", jwtAuthMiddleware, async (req, res) => {
  try {
    //check if user is admin
    if (!(await checkAdminRoute(req.user.id))) {
      return res.status(403).json({ error: "user has no admin role" });
    }

    const candidateID = req.params.candidateID;

    const response = await Candidate.findByIdAndDelete(candidateID, {
      new: true,
      runValidators: true,
    });

    if (!response) {
      return res.status(401).json({ error: "Candidate not found" });
    }
    console.log("Candidate Deleted");
    res.status(200).json({ response: response });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

//voting
router.post('/vote/:candidateID', jwtAuthMiddleware, async (req, res) => {
  //no admin can vote 
  //user can only vote once per candidate
  candidateID = req.params.candidateID;
  userId = req.user.id;
  try {
    //find the candidate
    const candidate = await Candidate.findById(candidateID);
    if(!candidate) {
      return res.status(404).json({ error: "Candidate not found" });
    }

    const user = await User.findById(userId);
    if(!user) {
      return res.status(404).json({ error: "User not found" });
    }
    if(user.isVoted){
      return res.status(400).json({ error: "User has already voted" });
    } 
    if(user.role === "admin") {
      return res.status(403).json({ error: "Admin cannot vote" });
    }

    //update candidate document to record the vote
    candidate.votes.push({ user: userId });
    candidate.voteCount++;
    await candidate.save();

    //update the user document
    user.isVoted = true;
    await user.save();

    res.status(200).json({ message: "Vote recorded successfully" });

  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}) 

//vote count
router.get('/vote/count', async( req, res) => {
  try {
    const candidate = await Candidate.find().sort({voteCount: 'desc'});

    const voteRecord = candidate.map((data) => {
      return {
        party: data.party,
        count: data.voteCount
      }
    });

    return res.status(200).json({ voteRecord });

  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
})


//list of candidates
router.get('/candidates', async (req, res) => {
  try {
    
    //fetch al candidates from DB
    const candidates = await Candidate.find().select("name party voteCount");
    //check if the list is empty
    if(!candidates || candidates.length === 0) {
      return res.status(404).json({ error: "No candidates found"  });
    }
    
    //return list
    res.status(200).json({ candidates: candidates });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
})
module.exports = router;
