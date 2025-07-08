class BusinessError extends Error {
    public code: number
    constructor(message: string, code: number = 200) {
        super(message)
        this.name = 'BusinessError'
        this.code = code
    }
}



class NetworkError extends Error {
    constructor(message: string) {
        super(message)
        this.name = 'NetworkError'
    }
}

class RequestError extends Error {
    constructor(message: string) {
        super(message)
        this.name = 'RequestError'
    }
}


export { BusinessError, NetworkError, RequestError };