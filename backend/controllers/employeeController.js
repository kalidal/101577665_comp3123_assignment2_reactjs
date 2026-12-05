const Employee = require("../models/Employee");
const fs = require("fs");
const path = require("path");
const logger = require("../utils/logger");

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function picturePath(file) {
  return file ? `/uploads/${file.filename}` : undefined;
}

async function listEmployees(req, res, next) {
  try {
    const employees = await Employee.find({ user: req.user.id }).sort({ created_at: -1 });
    res.status(200).json(employees);
  } catch (error) { next(error); }
}

async function searchEmployees(req, res, next) {
  try {
    const { department, position } = req.query;
    if (!department && !position) {
      return res.status(400).json({ message: "Provide department, position, or both to search." });
    }
    if ([department, position].filter(Boolean).some(v => v.length > 80)) {
      return res.status(400).json({ message: "Search terms must be 80 characters or fewer." });
    }

    const query = { user: req.user.id };
    if (department) query.department = { $regex: escapeRegex(department), $options: "i" };
    if (position) query.position = { $regex: escapeRegex(position), $options: "i" };

    const employees = await Employee.find(query).sort({ created_at: -1 });
    res.status(200).json(employees);
  } catch (error) { next(error); }
}

async function getEmployee(req, res, next) {
  try {
    const employee = await Employee.findOne({ _id: req.params.eid, user: req.user.id });
    if (!employee) return res.status(404).json({ message: "Employee not found." });
    res.status(200).json(employee);
  } catch (error) { next(error); }
}

async function createEmployee(req, res, next) {
  try {
    const data = { ...req.body, user: req.user.id };
    if (req.file) data.profile_picture = picturePath(req.file);
    const employee = await Employee.create(data);
    logger.info("Employee created", { userId: req.user.id, employeeId: employee._id.toString() });
    res.status(201).json(employee);
  } catch (error) {
    if (req.file) fs.unlink(req.file.path, () => {});
    next(error);
  }
}

async function updateEmployee(req, res, next) {
  try {
    const employee = await Employee.findOne({ _id: req.params.eid, user: req.user.id });
    if (!employee) {
      if (req.file) fs.unlink(req.file.path, () => {});
      return res.status(404).json({ message: "Employee not found." });
    }

    const allowed = ["first_name", "last_name", "email", "position", "salary", "date_of_joining", "department"];
    for (const field of allowed) {
      if (req.body[field] !== undefined) employee[field] = req.body[field];
    }

    const oldPicture = employee.profile_picture;
    if (req.file) employee.profile_picture = picturePath(req.file);
    await employee.save();

    if (req.file && oldPicture) {
      const oldPath = path.join(__dirname, "..", oldPicture.replace(/^\//, ""));
      fs.unlink(oldPath, () => {});
    }
    res.status(200).json(employee);
  } catch (error) {
    if (req.file) fs.unlink(req.file.path, () => {});
    next(error);
  }
}

async function deleteEmployee(req, res, next) {
  try {
    const eid = req.query.eid;
    if (!eid) return res.status(400).json({ message: "The eid query parameter is required." });
    const employee = await Employee.findOneAndDelete({ _id: eid, user: req.user.id });
    if (!employee) return res.status(404).json({ message: "Employee not found." });

    if (employee.profile_picture) {
      const filePath = path.join(__dirname, "..", employee.profile_picture.replace(/^\//, ""));
      fs.unlink(filePath, () => {});
    }
    logger.info("Employee deleted", { userId: req.user.id, employeeId: eid });
    res.status(204).send();
  } catch (error) { next(error); }
}

module.exports = {
  listEmployees, searchEmployees, getEmployee, createEmployee, updateEmployee, deleteEmployee
};
