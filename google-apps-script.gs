const SHEET_NAME = "Keputusan Kuiz Sifir";

function doPost(e) {
  const sheet = getResultSheet();
  const data = JSON.parse(e.postData.contents);

  sheet.appendRow([
    data.tarikhMasaGMT8,
    data.namaMurid,
    data.namaKelas,
    data.tempohSaat,
    data.tempohMasa,
    data.markah,
    data.jumlahSoalan,
    data.soalanDijawab,
    data.jumlahSalah,
    data.status,
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}

function getResultSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
    sheet.appendRow([
      "Tarikh/Masa GMT+8",
      "Nama Murid",
      "Nama Kelas",
      "Tempoh Saat",
      "Tempoh Masa",
      "Markah",
      "Jumlah Soalan",
      "Soalan Dijawab",
      "Jumlah Salah",
      "Status",
    ]);
  }

  return sheet;
}
