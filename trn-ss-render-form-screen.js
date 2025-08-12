/**
 * @NApiVersion 2.x
 * @NScriptType Suitelet
 */
define(['N/ui/serverWidget', 'N/log'], 
function(ui, log) {

    //TODO: Exemplo de resultado em tela, sem envio de emails, preparado para sandbox.

    function onRequest(context) {
        
        if (context.request.method === 'GET') {
            // --- GET: exibe formulário de teste ---
            var form = ui.createForm({
                title: 'Formulário de Teste - Sandbox'
            });

            form.addField({
                id: 'custpage_nome',
                type: ui.FieldType.TEXT,
                label: 'Nome'
            });

            form.addField({
                id: 'custpage_email',
                type: ui.FieldType.EMAIL,
                label: 'E-mail'
            });

            form.addSubmitButton({
                label: 'Enviar Dados'
            });

            context.response.writePage(form);

        } else if (context.request.method === 'POST') {
            // --- POST: exibe resultado dos dados enviados ---
            var nome = context.request.parameters.custpage_nome;
            var email = context.request.parameters.custpage_email;

            log.debug('Dados recebidos no Sandbox', {nome: nome, email: email});

            var form = ui.createForm({
                title: 'Resultado do Envio - Sandbox'
            });

            form.addField({
                id: 'custpage_msg',
                type: ui.FieldType.INLINEHTML,
                label: 'Resultado'
            }).defaultValue = '<div style="font-size:14px;">'
                            + '<p><b>Nome:</b> ' + nome + '</p>'
                            + '<p><b>E-mail:</b> ' + email + '</p>'
                            + '<p style="color:green;">✔ Dados processados com sucesso no ambiente de teste!</p>'
                            + '</div>';

            context.response.writePage(form);
        }
    }

    return {
        onRequest: onRequest
    };
});
