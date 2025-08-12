/**
 * @NApiVersion 2.x
 * @NScriptType Suitelet
 */
define(['N/ui/serverWidget', 'N/record', 'N/log'], 
function(ui, record, log) {

    function onRequest(context) {
        
        if (context.request.method === 'GET') {
            // --- MODO GET: mostrar formulário ---
            var form = ui.createForm({
                title: 'Cadastro Simples'
            });

            // Campo Nome
            form.addField({
                id: 'custpage_nome',
                type: ui.FieldType.TEXT,
                label: 'Nome'
            });

            // Campo Email
            form.addField({
                id: 'custpage_email',
                type: ui.FieldType.EMAIL,
                label: 'E-mail'
            });

            form.addSubmitButton({
                label: 'Enviar'
            });

            context.response.writePage(form);

        } else if (context.request.method === 'POST') {
            // --- MODO POST: processar envio ---
            var nome = context.request.parameters.custpage_nome;
            var email = context.request.parameters.custpage_email;

            log.debug('Dados recebidos', {nome: nome, email: email});

            var form = ui.createForm({
                title: 'Confirmação'
            });

            form.addField({
                id: 'custpage_msg',
                type: ui.FieldType.INLINEHTML,
                label: 'Mensagem'
            }).defaultValue = '<p>Obrigado, <b>' + nome + '</b>! Seus dados foram recebidos com sucesso.</p>';

            context.response.writePage(form);
        }
    }

    return {
        onRequest: onRequest
    };
});
