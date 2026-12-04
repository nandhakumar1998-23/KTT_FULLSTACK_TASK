document.addEventListener('DOMContentLoaded', function () {
  if (window.jQuery && jQuery.fn.dataTable) {
    jQuery('.data-table').each(function () {
      var table = jQuery(this);
      if (!jQuery.fn.DataTable.isDataTable(table)) {
        table.DataTable({ pageLength: 10, lengthMenu: [10, 25, 50, 100], order: [] });
      }
    });
  }
});
