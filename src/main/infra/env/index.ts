import dotenv from 'dotenv';

export const initEnv = () => {
    if (process.env.NODE_ENV === 'production') {
        return
    }

    dotenv.config({debug: true});
}