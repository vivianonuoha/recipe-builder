// ================================================================
// GOOGLE APPS SCRIPT — Recipe Builder Backend
// ================================================================
// HOW TO SET UP:
// 1. Open your Google Sheet
// 2. Go to Extensions → Apps Script
// 3. Delete any existing code and paste this entire file
// 4. Click Deploy → New deployment
// 5. Select "Web app"
// 6. Set "Execute as" → Me
// 7. Set "Who has access" → Anyone
// 8. Click Deploy and copy the URL
// 9. Paste that URL into the APPS_SCRIPT_URL variable in index.html
// ================================================================

// Configuration
const SHEET_NAME = 'Recipes';
const IMAGE_FOLDER_NAME = 'Recipe Images'; // Google Drive folder for images

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);

    if (!sheet) {
      return ContentService.createTextOutput(
        JSON.stringify({ success: false, error: 'Sheet "Recipes" not found' })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // Handle image upload to Google Drive
    let imageUrl = '';
    if (data.image && data.image.startsWith('data:image')) {
      imageUrl = saveImageToDrive(data.image, data.imageFileName || 'recipe-image.jpg');
    }

    // Append recipe row
    sheet.appendRow([
      data.recipeName,
      data.servings,
      data.prepTime,
      data.cookTime,
      data.ingredients,
      data.steps,
      imageUrl,
      new Date().toISOString()
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({ success: true, message: 'Recipe saved!' })
    ).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(
      JSON.stringify({ success: false, error: error.toString() })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService.createTextOutput(
    JSON.stringify({ status: 'Recipe Builder API is running' })
  ).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Saves a base64 image to Google Drive and returns a shareable URL
 */
function saveImageToDrive(base64Data, fileName) {
  try {
    // Get or create the images folder
    const folders = DriveApp.getFoldersByName(IMAGE_FOLDER_NAME);
    let folder;
    if (folders.hasNext()) {
      folder = folders.next();
    } else {
      folder = DriveApp.createFolder(IMAGE_FOLDER_NAME);
    }

    // Parse base64 data
    const matches = base64Data.match(/^data:image\/(png|jpeg|webp|jpg);base64,(.+)$/);
    if (!matches) return '';

    const mimeType = 'image/' + matches[1];
    const decoded = Utilities.base64Decode(matches[2]);
    const blob = Utilities.newBlob(decoded, mimeType, fileName);

    // Create file in folder
    const file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    // Return the direct viewable link
    return 'https://drive.google.com/uc?id=' + file.getId();

  } catch (error) {
    Logger.log('Image upload error: ' + error);
    return '';
  }
}

/**
 * One-time setup: Create the sheet with headers if it doesn't exist
 * Run this function manually once to set up your sheet
 */
function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  // Set headers
  const headers = [
    'Recipe Name',
    'Servings',
    'Prep Time',
    'Cook Time',
    'Ingredients',
    'Steps',
    'Image URL',
    'Date Added'
  ];

  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setValues([headers]);
  headerRange.setFontWeight('bold');
  headerRange.setBackground('#C84B31');
  headerRange.setFontColor('#FFFFFF');

  // Auto-resize columns
  for (let i = 1; i <= headers.length; i++) {
    sheet.autoResizeColumn(i);
  }

  // Set column widths for longer content
  sheet.setColumnWidth(5, 300); // Ingredients
  sheet.setColumnWidth(6, 400); // Steps

  // Freeze header row
  sheet.setFrozenRows(1);

  Logger.log('Sheet setup complete!');
}
