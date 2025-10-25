const { LicensedUser, License } = require('../models');
const { v4: uuidv4 } = require('uuid');
const XLSX = require('xlsx');
const fs = require('fs');

exports.uploadLicensedUsers = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    const workbook = XLSX.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);

    // Get or create default license
    const [license] = await License.findOrCreate({
      where: { name: 'Default License' },
      defaults: {
        id: uuidv4(),
        name: 'Default License',
        description: 'Default license for uploaded users',
        isActive: true
      }
    });

    let created = 0;
    let updated = 0;
    const errors = [];

    for (const row of data) {
      try {
        const userData = {
          name: row.name || row.Name,
          email: (row.email || row.Email || '').toLowerCase(),
          sin_number: row.sin_number || row.SIN || row['SIN Number'],
          department: row.department || row.Department,
          activated: true,
          license_id: license.id
        };

        if (!userData.name || !userData.email || !userData.sin_number) {
          errors.push(`Row missing required fields: ${JSON.stringify(row)}`);
          continue;
        }

        const [user, wasCreated] = await LicensedUser.findOrCreate({
          where: { email: userData.email },
          defaults: {
            id: uuidv4(),
            ...userData
          }
        });

        if (wasCreated) {
          created++;
        } else {
          // Update existing user
          await user.update(userData);
          updated++;
        }
      } catch (error) {
        errors.push(`Error processing row: ${error.message}`);
      }
    }

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      message: `Upload completed: ${created} created, ${updated} updated`,
      stats: { created, updated, errors: errors.length },
      errors: errors.slice(0, 10) // Return first 10 errors
    });

  } catch (error) {
    console.error('Upload error:', error);
    
    // Clean up file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      error: 'Failed to upload licensed users'
    });
  }
};