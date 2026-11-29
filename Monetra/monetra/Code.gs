
/**
 * APLIKASI KEUANGAN PRIBADI
 * Backend Google Apps Script
 *
 * Akun:
 * - BCA
 * - SeaBank
 * - Cash
 *
 * Sheet utama:
 * - Pemasukan
 * - Pengeluaran
 * - Tabungan
 * - Dana Darurat
 * - Saldo Akun
 * - Mutasi Akun
 */

const APP_CONFIG = {
  TIME_ZONE: 'Asia/Jakarta',
  APP_TITLE: 'Monetra — Keuangan Pribadi',

  SHEETS: {
    income: 'Pemasukan',
    expense: 'Pengeluaran',
    savings: 'Tabungan',
    emergency: 'Dana Darurat',
    accounts: 'Saldo Akun',
    ledger: 'Mutasi Akun'
  },

  ACCOUNTS: ['BCA', 'SeaBank', 'Cash', 'Tabungan', 'Dana Darurat'],


  CATEGORIES: {
    income: [
      'Gaji',
      'Bonus',
      'Freelance',
      'Bisnis',
      'Investasi',
      'Hadiah',
      'Lainnya'
    ],
    expense: [
      'Makanan',
      'Transportasi',
      'Belanja',
      'Tagihan',
      'Hiburan',
      'Kesehatan',
      'Pendidikan',
      'Rumah Tangga',
      'Tabungan',
      'Dana Darurat',
      'Transfer',
      'Lainnya'
    ]
  }
};


/* =====================================================
   WEB APP
===================================================== */

function doGet() {
  return HtmlService
    .createHtmlOutputFromFile('Index')
    .setTitle(APP_CONFIG.APP_TITLE)
    .addMetaTag(
      'viewport',
      'width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover'
    )
    .addMetaTag('mobile-web-app-capable', 'yes')
    .addMetaTag('apple-mobile-web-app-capable', 'yes');
}


/* =====================================================
   INITIALIZATION
===================================================== */

function getBootstrap() {
  try {
    const ss = getSpreadsheet_();

    ensureTransactionSheet_(ss, APP_CONFIG.SHEETS.income);
    ensureTransactionSheet_(ss, APP_CONFIG.SHEETS.expense);
    ensureFundSheet_(ss, APP_CONFIG.SHEETS.savings);
    ensureFundSheet_(ss, APP_CONFIG.SHEETS.emergency);
    ensureAccountSheet_(ss);
    ensureLedgerSheet_(ss);

    const income = readTransactionRecords_(
      ss,
      APP_CONFIG.SHEETS.income,
      'income'
    );

    const expense = readTransactionRecords_(
      ss,
      APP_CONFIG.SHEETS.expense,
      'expense'
    );

    const savings = readFundRecords_(
      ss,
      APP_CONFIG.SHEETS.savings
    );

    const emergency = readFundRecords_(
      ss,
      APP_CONFIG.SHEETS.emergency
    );

    return {
      success: true,
      appTitle: APP_CONFIG.APP_TITLE,
      today: today_(),
      spreadsheetName: ss.getName(),

      records: {
        income: income,
        expense: expense
      },

      funds: {
        savings: savings,
        emergency: emergency
      },

      accounts: getAccountBalances_(),

      categories: APP_CONFIG.CATEGORIES,

      accountNames: APP_CONFIG.ACCOUNTS
    };

  } catch (error) {
    throw new Error(userSafeError_(error));
  }
}


/* =====================================================
   SPREADSHEET HELPERS
===================================================== */

function getSpreadsheet_() {
  const spreadsheetId = PropertiesService
    .getScriptProperties()
    .getProperty('SPREADSHEET_ID');

  if (!spreadsheetId) {
    throw new Error(
      'Konfigurasi belum lengkap. Tambahkan SPREADSHEET_ID pada Project Settings > Script Properties.'
    );
  }

  return SpreadsheetApp.openById(spreadsheetId.trim());
}

function getInitialBalances_() {
  const raw = PropertiesService
    .getScriptProperties()
    .getProperty('INITIAL_BALANCES_JSON');

  if (!raw) return {};

  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (error) {
    throw new Error('INITIAL_BALANCES_JSON bukan JSON yang valid.');
  }
}

function getSheet_(ss, name) {
  let sheet = ss.getSheetByName(name);

  if (!sheet) {
    sheet = ss.insertSheet(name);
  }

  return sheet;
}

function ensureHeaders_(sheet, headers) {
  if (sheet.getLastRow() === 0) {
    sheet
      .getRange(1, 1, 1, headers.length)
      .setValues([headers]);

    sheet.setFrozenRows(1);
    return;
  }

  const lastColumn = Math.max(
    sheet.getLastColumn(),
    headers.length
  );

  const existing = sheet
    .getRange(1, 1, 1, lastColumn)
    .getValues()[0]
    .map(value => String(value).trim());

  headers.forEach(header => {
    if (!existing.includes(header)) {
      const nextColumn = sheet.getLastColumn() + 1;

      sheet
        .getRange(1, nextColumn)
        .setValue(header);
    }
  });

  sheet.setFrozenRows(1);
}

function getHeaderMap_(sheet) {
  const lastColumn = sheet.getLastColumn();

  if (lastColumn < 1) {
    return {};
  }

  const headers = sheet
    .getRange(1, 1, 1, lastColumn)
    .getValues()[0];

  const map = {};

  headers.forEach((header, index) => {
    const key = String(header).trim();

    if (key) {
      map[key] = index + 1;
    }
  });

  return map;
}

function ensureTransactionSheet_(ss, name) {
  const sheet = getSheet_(ss, name);

  ensureHeaders_(sheet, [
    'Tanggal',
    'Kategori',
    'Nominal',
    'Catatan',
    '_ID',
    'Akun'
  ]);

  return sheet;
}

function ensureFundSheet_(ss, name) {
  const sheet = getSheet_(ss, name);

  ensureHeaders_(sheet, [
    'Tanggal',
    'Jenis',
    'Nominal',
    'Akun',
    'Catatan',
    '_ID'
  ]);

  return sheet;
}

function ensureAccountSheet_(ss) {
  const sheet = getSheet_(ss, APP_CONFIG.SHEETS.accounts);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, 3).setValues([['Akun', 'Saldo Awal', 'Tanggal Mulai']]);
    sheet.setFrozenRows(1);
  }
  ensureHeaders_(sheet, ['Akun', 'Saldo Awal', 'Tanggal Mulai']);
  const headers = getHeaderMap_(sheet);
  const lastRow = sheet.getLastRow();
  const existing = lastRow >= 2
    ? sheet.getRange(2, headers['Akun'], lastRow - 1, 1).getDisplayValues().flat().map(v => String(v).trim())
    : [];
  // Tambahkan akun yang belum ada saja; saldo/baris yang sudah ada tidak ditimpa.
  const missing = APP_CONFIG.ACCOUNTS.filter(name => !existing.includes(name));
  if (missing.length) {
    const startRow = sheet.getLastRow() + 1;
    missing.forEach((name, i) => {
      sheet.getRange(startRow + i, headers['Akun']).setValue(name);
      sheet.getRange(startRow + i, headers['Saldo Awal']).setValue(Number(getInitialBalances_()[name]) || 0);
      sheet.getRange(startRow + i, headers['Tanggal Mulai']).setValue(isoToDate_(today_()));
    });
  }
  return sheet;
}

function ensureLedgerSheet_(ss) {
  const sheet = getSheet_(
    ss,
    APP_CONFIG.SHEETS.ledger
  );

  ensureHeaders_(sheet, [
    'ID',
    'Tanggal',
    'Jenis',
    'Akun',
    'Dari',
    'Ke',
    'Nominal',
    'Referensi ID',
    'Catatan'
  ]);

  return sheet;
}


/* =====================================================
   READ TRANSACTIONS
===================================================== */

function readTransactionRecords_(ss, sheetName, type) {
  const sheet = ensureTransactionSheet_(ss, sheetName);
  const lastRow = sheet.getLastRow();

  if (lastRow < 2) {
    return [];
  }

  const values = sheet
    .getRange(2, 1, lastRow - 1, sheet.getLastColumn())
    .getValues();

  const headers = getHeaderMap_(sheet);

  return values
    .map(row => {
      const date = row[headers['Tanggal'] - 1];
      const category = row[headers['Kategori'] - 1];
      const amount = row[headers['Nominal'] - 1];
      const note = row[headers['Catatan'] - 1];
      const id = row[headers['_ID'] - 1];
      const account = headers['Akun'] ? row[headers['Akun'] - 1] : '';

      if (!id) return null;

      return {
        id: String(id),
        type: type,
        date: normalizeDate_(date),
        category: String(category || ''),
        amount: Number(amount) || 0,
        note: String(note || ''),
        account: String(account || '')
      };
    })
    .filter(Boolean)
    .reverse();
}


/* =====================================================
   SAVE INCOME / EXPENSE
===================================================== */

function saveTransaction(payload) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    if (!payload) {
      throw new Error('Data transaksi tidak ditemukan.');
    }

    const type = normalizeType_(payload.type);
    const date = normalizeIsoDate_(payload.date);
    const category = cleanText_(payload.category, 100);
    const amount = parseAmount_(payload.amount);
    const note = cleanText_(payload.note, 500);
    const account = validateAccount_(payload.account);

    if (!category) {
      throw new Error('Kategori wajib diisi.');
    }

    if (amount <= 0) {
      throw new Error('Nominal harus lebih dari nol.');
    }

    const ss = getSpreadsheet_();

    const sheetName = type === 'income'
      ? APP_CONFIG.SHEETS.income
      : APP_CONFIG.SHEETS.expense;

    const sheet = ensureTransactionSheet_(ss, sheetName);
    ensureLedgerSheet_(ss);

    const id = payload.id
      ? String(payload.id)
      : Utilities.getUuid();

    const row = findTransactionRow_(sheet, id);
    const headers = getHeaderMap_(sheet);

    const values = {
      'Tanggal': isoToDate_(date),
      'Kategori': category,
      'Nominal': amount,
      'Catatan': note,
      '_ID': id,
      'Akun': account
    };

    if (row) {
      Object.keys(values).forEach(key => {
        sheet.getRange(row, headers[key]).setValue(values[key]);
      });
    } else {
      const newRow = sheet.getLastRow() + 1;

      Object.keys(values).forEach(key => {
        sheet.getRange(newRow, headers[key]).setValue(values[key]);
      });
    }

    const allocation = type === 'expense' && ['Tabungan', 'Dana Darurat'].includes(category);
    upsertLedgerEntry_({
      id: Utilities.getUuid(), date: date,
      type: allocation ? 'transfer' : type,
      account: allocation ? '' : account,
      from: allocation ? account : '',
      to: allocation ? category : '',
      amount: amount, referenceId: id, note: note
    });

    return {
      success: true,
      id: id,
      message: 'Transaksi berhasil disimpan.'
    };

  } catch (error) {
    throw new Error(userSafeError_(error));
  } finally {
    lock.releaseLock();
  }
}


/* =====================================================
   DELETE INCOME / EXPENSE
===================================================== */

function deleteTransaction(payload) {
  const id = typeof payload === 'string'
    ? payload
    : payload && payload.id;

  if (!id) {
    throw new Error('ID transaksi tidak ditemukan.');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    const ss = getSpreadsheet_();

    [
      APP_CONFIG.SHEETS.income,
      APP_CONFIG.SHEETS.expense
    ].forEach(name => {
      const sheet = ss.getSheetByName(name);

      if (!sheet) return;

      const row = findTransactionRow_(sheet, id);

      if (row) {
        sheet.deleteRow(row);
      }
    });

    deleteLedgerByReference_(String(id));

    return {
      success: true,
      message: 'Transaksi berhasil dihapus.'
    };

  } catch (error) {
    throw new Error(userSafeError_(error));
  } finally {
    lock.releaseLock();
  }
}


/* =====================================================
   ACCOUNT BALANCES
===================================================== */

function getAccountBalances_() {
  const ss = getSpreadsheet_();
  const accountSheet = ensureAccountSheet_(ss);
  const ledgerSheet = ensureLedgerSheet_(ss);
  const values = accountSheet.getDataRange().getValues();
  const headers = getHeaderMap_(accountSheet);
  const ledgerRows = ledgerSheet.getDataRange().getValues();
  const balances = {}, startDates = {};
  APP_CONFIG.ACCOUNTS.forEach(name => { balances[name] = 0; });
  values.slice(1).forEach(row => {
    const name = String(row[headers['Akun'] - 1] || '').trim();
    if (balances[name] === undefined) return;
    balances[name] = Number(row[headers['Saldo Awal'] - 1]) || 0;
    startDates[name] = normalizeDate_(row[headers['Tanggal Mulai'] - 1]) || '0000-00-00';
  });
  ledgerRows.slice(1).forEach(row => {
    const date = normalizeDate_(row[1]), type = String(row[2] || '');
    const account = String(row[3] || ''), from = String(row[4] || ''), to = String(row[5] || '');
    const amount = Number(row[6]) || 0;
    if (type === 'income' && balances[account] !== undefined && date >= (startDates[account] || '0000-00-00')) balances[account] += amount;
    if (type === 'expense' && balances[account] !== undefined && date >= (startDates[account] || '0000-00-00')) balances[account] -= amount;
    if (type === 'transfer') {
      if (balances[from] !== undefined && date >= (startDates[from] || '0000-00-00')) balances[from] -= amount;
      if (balances[to] !== undefined && date >= (startDates[to] || '0000-00-00')) balances[to] += amount;
    }
  });
  return APP_CONFIG.ACCOUNTS.map(name => ({ name, balance: balances[name] }));
}

/* =====================================================
   ACCOUNT TRANSFER
===================================================== */

function saveAccountTransfer(payload) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    if (!payload) {
      throw new Error('Data transfer tidak ditemukan.');
    }

    const from = validateAccount_(payload.from);
    const to = validateAccount_(payload.to);
    const amount = parseAmount_(payload.amount);
    const date = normalizeIsoDate_(payload.date);
    const note = cleanText_(payload.note, 500);

    if (from === to) {
      throw new Error('Akun asal dan tujuan tidak boleh sama.');
    }

    if (amount <= 0) {
      throw new Error('Nominal transfer harus lebih dari nol.');
    }

    const balances = getAccountBalances_();
    const source = balances.find(item => item.name === from);

    if (!source || source.balance < amount) {
      throw new Error('Saldo akun asal tidak mencukupi.');
    }

    const id = Utilities.getUuid();

    appendLedgerRow_({
      id: id,
      date: date,
      type: 'transfer',
      account: '',
      from: from,
      to: to,
      amount: amount,
      referenceId: id,
      note: note
    });

    return {
      success: true,
      id: id,
      message: 'Transfer berhasil dicatat.'
    };

  } catch (error) {
    throw new Error(userSafeError_(error));
  } finally {
    lock.releaseLock();
  }
}


/* =====================================================
   SAVINGS / EMERGENCY FUNDS
===================================================== */

function readFundRecords_(ss, sheetName) {
  const sheet = ensureFundSheet_(ss, sheetName);
  const lastRow = sheet.getLastRow();

  if (lastRow < 2) {
    return [];
  }

  const values = sheet
    .getRange(2, 1, lastRow - 1, sheet.getLastColumn())
    .getValues();

  const headers = getHeaderMap_(sheet);

  return values
    .map(row => {
      const id = row[headers['_ID'] - 1];

      if (!id) return null;

      return {
        id: String(id),
        date: normalizeDate_(row[headers['Tanggal'] - 1]),
        type: String(row[headers['Jenis'] - 1] || 'setor'),
        amount: Number(row[headers['Nominal'] - 1]) || 0,
        account: String(row[headers['Akun'] - 1] || ''),
        note: String(row[headers['Catatan'] - 1] || '')
      };
    })
    .filter(Boolean)
    .reverse();
}

function saveFundTransaction(payload) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    if (!payload) {
      throw new Error('Data dana tidak ditemukan.');
    }

    const fundType = String(payload.fund || payload.fundType || '');
    const sheetName = fundSheetName_(fundType);

    const date = normalizeIsoDate_(payload.date);
    const type = String(payload.type || 'setor').toLowerCase();
    const amount = parseAmount_(payload.amount);
    const account = validateAccount_(payload.account);
    const note = cleanText_(payload.note, 500);

    if (!['setor', 'tarik'].includes(type)) {
      throw new Error('Jenis transaksi dana tidak valid.');
    }

    if (amount <= 0) {
      throw new Error('Nominal harus lebih dari nol.');
    }

    const ss = getSpreadsheet_();
    const sheet = ensureFundSheet_(ss, sheetName);

    const id = payload.id
      ? String(payload.id)
      : Utilities.getUuid();

    const headers = getHeaderMap_(sheet);
    const row = findTransactionRow_(sheet, id);

    const values = {
      'Tanggal': isoToDate_(date),
      'Jenis': type,
      'Nominal': amount,
      'Akun': account,
      'Catatan': note,
      '_ID': id
    };

    if (row) {
      Object.keys(values).forEach(key => {
        sheet.getRange(row, headers[key]).setValue(values[key]);
      });
    } else {
      const newRow = sheet.getLastRow() + 1;

      Object.keys(values).forEach(key => {
        sheet.getRange(newRow, headers[key]).setValue(values[key]);
      });
    }

    return {
      success: true,
      id: id,
      message: 'Transaksi dana berhasil disimpan.'
    };

  } catch (error) {
    throw new Error(userSafeError_(error));
  } finally {
    lock.releaseLock();
  }
}

function deleteFundTransaction(payload) {
  const id = typeof payload === 'string'
    ? payload
    : payload && payload.id;

  const fundType = typeof payload === 'object' && payload
    ? payload.fund || payload.fundType
    : '';

  if (!id) {
    throw new Error('ID transaksi dana tidak ditemukan.');
  }

  const ss = getSpreadsheet_();
  const sheetName = fundSheetName_(fundType);
  const sheet = ss.getSheetByName(sheetName);

  if (!sheet) {
    throw new Error('Sheet dana tidak ditemukan.');
  }

  const row = findTransactionRow_(sheet, id);

  if (row) {
    sheet.deleteRow(row);
  }

  return {
    success: true,
    message: 'Transaksi dana berhasil dihapus.'
  };
}

function getFundBalances_() {
  const ss = getSpreadsheet_();

  const savings = readFundRecords_(
    ss,
    APP_CONFIG.SHEETS.savings
  );

  const emergency = readFundRecords_(
    ss,
    APP_CONFIG.SHEETS.emergency
  );

  return {
    savings: calculateFundBalance_(savings),
    emergency: calculateFundBalance_(emergency)
  };
}

function calculateFundBalance_(records) {
  return records.reduce((total, item) => {
    return total + (
      item.type === 'tarik'
        ? -item.amount
        : item.amount
    );
  }, 0);
}


/* =====================================================
   LEDGER
===================================================== */

function upsertLedgerEntry_(entry) {
  const sheet = ensureLedgerSheet_(getSpreadsheet_());
  const values = [entry.id, isoToDate_(entry.date), entry.type, entry.account || '',
    entry.from || '', entry.to || '', entry.amount, entry.referenceId, entry.note || ''];
  const lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    const refs = sheet.getRange(2, 8, lastRow - 1, 1).getValues();
    let updated = false;
    for (let i = refs.length - 1; i >= 0; i--) {
      if (String(refs[i][0]) === String(entry.referenceId)) {
        if (!updated) {
          sheet.getRange(i + 2, 1, 1, values.length).setValues([values]);
          updated = true;
        } else sheet.deleteRow(i + 2);
      }
    }
    if (updated) return;
  }
  sheet.appendRow(values);
}

function appendLedgerRow_(entry) {
  const ss = getSpreadsheet_();
  const sheet = ensureLedgerSheet_(ss);

  sheet.appendRow([
    entry.id,
    isoToDate_(entry.date),
    entry.type,
    entry.account || '',
    entry.from || '',
    entry.to || '',
    entry.amount,
    entry.referenceId || '',
    entry.note || ''
  ]);
}

function deleteLedgerByReference_(referenceId) {
  const ss = getSpreadsheet_();
  const sheet = ss.getSheetByName(APP_CONFIG.SHEETS.ledger);

  if (!sheet || sheet.getLastRow() < 2) return;

  const refs = sheet
    .getRange(2, 8, sheet.getLastRow() - 1, 1)
    .getValues();

  for (let i = refs.length - 1; i >= 0; i--) {
    if (String(refs[i][0]) === String(referenceId)) {
      sheet.deleteRow(i + 2);
    }
  }
}


/* =====================================================
   GENERAL HELPERS
===================================================== */

function findTransactionRow_(sheet, id) {
  const headers = getHeaderMap_(sheet);
  const idColumn = headers['_ID'];

  if (!idColumn || sheet.getLastRow() < 2) {
    return null;
  }

  const ids = sheet
    .getRange(2, idColumn, sheet.getLastRow() - 1, 1)
    .getValues();

  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) {
      return i + 2;
    }
  }

  return null;
}

function validateAccount_(value) {
  const account = String(value || '').trim();

  if (!APP_CONFIG.ACCOUNTS.includes(account)) {
    throw new Error('Pilih akun yang valid.');
  }

  return account;
}

function normalizeType_(value) {
  const type = String(value || '').toLowerCase();

  if (['income', 'pemasukan'].includes(type)) {
    return 'income';
  }

  if (['expense', 'pengeluaran'].includes(type)) {
    return 'expense';
  }

  throw new Error('Jenis transaksi tidak valid.');
}

function fundSheetName_(value) {
  const type = String(value || '').toLowerCase();

  if (
    type === 'savings' ||
    type === 'tabungan'
  ) {
    return APP_CONFIG.SHEETS.savings;
  }

  if (
    type === 'emergency' ||
    type === 'dana darurat' ||
    type === 'danadarurat'
  ) {
    return APP_CONFIG.SHEETS.emergency;
  }

  throw new Error('Jenis dana tidak valid.');
}

function parseAmount_(value) {
  if (typeof value === 'number') {
    return Math.round(value);
  }

  const cleaned = String(value || '')
    .replace(/[^\d-]/g, '');

  const amount = Number(cleaned);

  if (!Number.isFinite(amount)) {
    throw new Error('Nominal tidak valid.');
  }

  return Math.round(amount);
}

function normalizeIsoDate_(value) {
  if (!value) {
    return today_();
  }

  const text = String(value).trim();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    throw new Error('Format tanggal tidak valid.');
  }

  const date = new Date(text + 'T00:00:00');

  if (isNaN(date.getTime())) {
    throw new Error('Tanggal tidak valid.');
  }

  return text;
}

function isoToDate_(value) {
  const parts = String(value).split('-');

  return new Date(
    Number(parts[0]),
    Number(parts[1]) - 1,
    Number(parts[2])
  );
}

function normalizeDate_(value) {
  if (!value) return '';

  if (value instanceof Date) {
    return Utilities.formatDate(
      value,
      APP_CONFIG.TIME_ZONE,
      'yyyy-MM-dd'
    );
  }

  const text = String(value);

  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return text;
  }

  const match = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);

  if (match) {
    return [
      match[3],
      String(match[2]).padStart(2, '0'),
      String(match[1]).padStart(2, '0')
    ].join('-');
  }

  return text;
}

function today_() {
  return Utilities.formatDate(
    new Date(),
    APP_CONFIG.TIME_ZONE,
    'yyyy-MM-dd'
  );
}

function cleanText_(value, maxLength) {
  return String(value || '')
    .trim()
    .slice(0, maxLength);
}

function userSafeError_(error) {
  return error && error.message
    ? error.message
    : 'Terjadi kesalahan. Silakan coba lagi.';
}

