/*
 * 每一冊只需要修改這個檔案。
 * 其他檔案（index.html、app.js、style.css）12 冊共用，不用動。
 */
window.SITE_CONFIG = {
  // 對應試算表「冊次」欄位的值
  book: '5',
  subject: '生活科技',
  title: '第 5 冊（3上）',

  // Google 試算表「發布到網路」後取得的 CSV 網址（見 維護說明.md）。
  // 留空時，網站會使用 data/fallback.js 裡的內建資料。
  sheetCsvUrl: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTwO8xWVNFMpIx3FiredOLFg0n9evX48_sT_dqb5ws-OqlX8E8ntnq84kNgInvsg1IJyx5uRi4FD56V/pub?gid=1075096795&single=true&output=csv',

  homeUrl: 'https://knsh-tech-group.github.io/link/',
  logo: 'https://knsh-tech-group.github.io/tech-link/book5/images/liv-logo.png',
  mascot: 'https://knsh-tech-group.github.io/tech-link/book5/images/robot.png'
};
