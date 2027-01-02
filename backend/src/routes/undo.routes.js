const express = require("express");
const { allowRoles } = require("../middleware/auth");
const { LEADER, HR, MANAGER, error } = require("../utils/helpers");
const { runUndo, UndoError } = require("../utils/undo");

const router = express.Router();

// Reverse a recent change, using the id returned with it
router.post("/:id", allowRoles(LEADER, HR, MANAGER), (req, res) => {
  try {
    res.json({ message: runUndo(req, req.params.id) });
  } catch (err) {
    if (err instanceof UndoError) {
      return error(res, err.message, err.status);
    }

    throw err;
  }
});

module.exports = router;
