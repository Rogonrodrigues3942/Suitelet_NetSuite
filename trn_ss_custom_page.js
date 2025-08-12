/**
* @NApiVersion 2.1
* @NScriptType Suitelet
*/

define(['N/https', 'N/record', 'N/email', 'N/search', 'N/log'],
    function callbackFunction(https, record, email, search, log) {

        function getFunction(context) {

            let contentRequest = https.get({
                url: "https://LinkToFormPage.html"   //TODO:  veja o próximo trecho
            });

            let contentDocument = contentRequest.body;
            log.debug('getFunction - Dados de contentDocument', contentDocument);

            let sponsorid = context.request.parameters.sponsorid;
            log.debug('getFunction - Dados de sponsorid', sponsorid);

            if (sponsorid && sponsorid != "" && sponsorid != null) {
                contentDocument = contentDocument.replace("{{sponsorid}}", sponsorid);
                log.debug("getFunction - Setting Sponsor", sponsorid)
            }

            let projectid = context.request.parameters.projectid;
            log.debug('getFunction - Dados de projectid', projectid)

            if (projectid && projectid != "" && projectid != null) {
                contentDocument = contentDocument.replace("{{projectid}}", projectid);
                log.debug("getFunction - Setting Project", projectid);
            }

            context.response.write(contentDocument);
        }

        function postFunction(context) {
            let params = context.request.parameters;
            let emailString = "First Name: {{firstname}}\nLast Name: {{lastname}}\nEmail: {{email}}\nFacebook URL: {{custentity_fb_url}}"
            let contactRecord = record.create({
                type: "contact",
                isDynamic: true
            });

            for (param in params) {
                if (param === "company") {
                    if (params[param] !== "{{sponsorid}}") {
                        contactRecord.setValue({
                            fieldId: param,
                            value: params[param]
                        });
                        let lkpfld = search.lookupFields({
                            type: "vendor",
                            id: params["company"],
                            columns: ["entityid"]
                        });
                        emailString += "\nSponsor: " + lkpfld.entityid;
                    }
                    else {
                        contactRecord.setValue({
                            fieldId: "custentity_sv_shn_isindi",
                            value: true
                        })
                    }
                }
                else {
                    if (param !== "project") {
                        contactRecord.setValue({
                            fieldId: param,
                            value: params[param]
                        });
                        let replacer = "{{" + param + "}}";
                        emailString = emailString.replace(replacer, params[param]);
                    }
                }
            }

            let contactId = contactRecord.save({
                ignoreMandatoryFields: true,
                enableSourcing: true
            });

            log.debug("postFunction - Record ID", contactId);

            if (params["project"] && params["project"] !== "" && params["project"] != null && params
            ["project"] !== "{{projectid}}") {
                let lkpfld = search.lookupFields({
                    type: "job",
                    id: params["project"],
                    columns: ["companyname"]
                });
                log.debug('postFunction - lkpfld', lkpfld);

                emailString += "\nProject Name: " + lkpfld.companyname;

                let participationRec = record.create({
                    type: "customrecord_project_participants",
                    isDynamic: true
                });
                log.debug('postFunction - participationRec', participationRec);


                participationRec.setValue({
                    fieldId: "custrecord_participants_volunteer",
                    value: contactId
                })

                participationRec.setValue({
                    fieldId: "custrecord_participants_project",
                    value: params["project"]
                })

                let participationId = participationRec.save({
                    enableSourcing: true,
                    ignoreMandatoryFields: true
                })
                log.debug('postFunction - participationId', participationId);

            }

            log.debug("postFunction - postFunction - Email String", emailString);

            email.send({
                author: -5,
                recipients: 256,
                subject: "New Volunteer Signed Up",
                body: "A new volunteer has joined:\n\n" + emailString
            });

            email.send({
                author: -5,
                recipients: params["email"],
                subject: "Thank you!",
                body: "Thank you for volunteering:\n\n" + emailString
            });

            let contentRequest = https.get({
                url: "https://LinkToFormCompletePage.html"
            });
            log.debug('postFunction - contentRequest', contentRequest);


            let contentDocument = contentRequest.body;
            log.debug('postFunction - contentDocument', contentDocument);

            context.response.write(contentDocument);

        }

        function onRequestFxn(context) {
            if (context.request.method === "GET") {
                getFunction(context)
            }
            else {
                postFunction(context)
            }

        }

        return {
            onRequest: onRequestFxn
        };
        
    });