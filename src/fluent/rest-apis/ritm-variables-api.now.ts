import { RestApi } from '@servicenow/sdk/core'

RestApi({
    $id: Now.ID['restapi-ritm-vars'],
    name: 'RITM Variables API',
    serviceId: 'restapi_ritm_vars',
    consumes: 'application/json',
    routes: [
        {
            $id: Now.ID['get-ritm-vars'],
            path: '/ritm/{ritmId}/variables',
            method: 'GET',
            script: `
                (function process( /*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {
                    var ritmId = request.pathParams.ritmId;

                    response.setBody({ ritmId: ritmId })
                })(request, response)
            `
        }
    ]
})
