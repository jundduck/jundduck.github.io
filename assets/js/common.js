$(document).ready(function() {
    $('a.abstract, button.abstract').click(function() {
        const panel = $(this).parent().parent().find(".abstract.hidden");
        panel.toggleClass('open');
        if (this.tagName === 'BUTTON') $(this).attr('aria-expanded', String(panel.hasClass('open')));
    });
    $('a.bibtex, button.bibtex').click(function() {
        const panel = $(this).parent().parent().find(".bibtex.hidden");
        panel.toggleClass('open');
        if (this.tagName === 'BUTTON') $(this).attr('aria-expanded', String(panel.hasClass('open')));
    });
    $('a').removeClass('waves-effect waves-light');
});
