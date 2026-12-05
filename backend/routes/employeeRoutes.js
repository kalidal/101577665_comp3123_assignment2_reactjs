const router = require("express").Router();
const { body, param, query } = require("express-validator");
const authenticateToken = require("../middleware/auth");
const upload = require("../middleware/upload");
const validate = require("../middleware/validate");
const controller = require("../controllers/employeeController");

const employeeRules = [
  body("first_name").trim().notEmpty().isLength({ max: 50 }).withMessage("First name is required (maximum 50 characters)."),
  body("last_name").trim().notEmpty().isLength({ max: 50 }).withMessage("Last name is required (maximum 50 characters)."),
  body("email").trim().isEmail().withMessage("A valid employee email is required."),
  body("position").trim().notEmpty().isLength({ max: 80 }).withMessage("Position is required."),
  body("salary").isFloat({ min: 0 }).withMessage("Salary must be a non-negative number."),
  body("date_of_joining").isISO8601().withMessage("Date of joining must be a valid date."),
  body("department").trim().notEmpty().isLength({ max: 80 }).withMessage("Department is required.")
];

router.use(authenticateToken);

router.get("/employees/search",
  query("department").optional().trim().isLength({ min: 1, max: 80 }),
  query("position").optional().trim().isLength({ min: 1, max: 80 }),
  validate, controller.searchEmployees
);

router.get("/employees", controller.listEmployees);

router.post(
  "/employees",
  upload.single("profile_picture"),
  upload.verifyImage,
  employeeRules,
  validate,
  controller.createEmployee
);
router.get("/employees/:eid",
  param("eid").isMongoId().withMessage("Invalid employee ID."),
  validate, controller.getEmployee
);

router.put("/employees/:eid",
  param("eid").isMongoId().withMessage("Invalid employee ID."),
  upload.single("profile_picture"),
  upload.verifyImage,
  body("first_name").optional().trim().isLength({ min: 1, max: 50 }).withMessage("First name must be 1–50 characters."),
  body("last_name").optional().trim().isLength({ min: 1, max: 50 }).withMessage("Last name must be 1–50 characters."),
  body("email").optional().trim().isEmail().withMessage("Enter a valid employee email."),
  body("position").optional().trim().isLength({ min: 1, max: 80 }).withMessage("Position must be 1–80 characters."),
  body("salary").optional().isFloat({ min: 0 }).withMessage("Salary must be a non-negative number."),
  body("date_of_joining").optional().isISO8601().withMessage("Date of joining must be a valid date."),
  body("department").optional().trim().isLength({ min: 1, max: 80 }).withMessage("Department must be 1–80 characters."),
  validate, controller.updateEmployee
);

router.delete("/employees",
  query("eid").isMongoId().withMessage("A valid eid query parameter is required."),
  validate, controller.deleteEmployee
);

module.exports = router;
