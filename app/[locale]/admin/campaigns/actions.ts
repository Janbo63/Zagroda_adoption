'use server';

const DISABLED_ERROR = 'Remote shell execution is disabled on the public web container.';

export async function runPythonCommand(_command: string) {
    return {
        success: false,
        error: DISABLED_ERROR,
        output: '',
    };
}

export async function runPythonBackground(_command: string) {
    return {
        success: false,
        error: DISABLED_ERROR,
        output: '',
    };
}
