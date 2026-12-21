import { RestApi } from '@servicenow/sdk/core'

RestApi({
    $id: Now.ID['restapi-ritm-vars'],
    name: 'RITM Variables API',
    serviceId: 'restapi_ritm_vars',
    consumes: 'application/json',
    routes: [
        {
            $id: Now.ID['get-ritm-vars'],
            path: '/ritm/{ritmID}/variables',
            method: 'GET',
            script: `
                (function process( /*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {
                    var ritmID = request.pathParams.ritmID;
                    var variables = [];

                    var ritm = new GlideRecordSecure('sc_req_item');
                    if (!ritm.get(ritmID) || !ritm.canRead()) {
                        response.setStatus(404);
                        response.setBody({ error: 'Request item not found' });
                        return;
                    }

                    var gr = new GlideRecord('sc_item_option_mtom');
                    gr.addQuery('request_item', ritmID);
                    gr.query();

                    while (gr.next()) {
                        var option = gr.sc_item_option.getRefRecord();

                        if (option.isValidRecord()) {
                            var question = option.item_option_new.getRefRecord();

                            if (question.isValidRecord()) {
                                var answer = option.getValue('value');
                                var label = question.getValue('question_text');
                                variables.push({
                                    question: label,
                                    answer,
                                })
                            }
                        }
                    }
                    
                    response.setBody(variables);
                })(request, response)
            `
        }
    ]
})
