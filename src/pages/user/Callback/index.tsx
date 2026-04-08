import { fetchAPIFromBackendSingleWithErrorHandling } from '@/api';
import LottieWrapper from '@/components/LottieWrapper';
import { CircularProgress, Paper, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';

interface RedirectResponse {
    redirect: string;
}

const CallbackPage = () => {

    const [searchParams] = useSearchParams();


    const { error, isError } = useQuery({
        queryKey: ['auth-callback', searchParams.toString()],
        enabled: !!searchParams.toString(), // Only run if query params exist
        retry: false,           // Don't retry auth failures
        refetchOnWindowFocus: false,
        queryFn: async () => {
            const baseURL = window.location.origin;
            const res = await fetchAPIFromBackendSingleWithErrorHandling<RedirectResponse>(
                `/user/callback?${searchParams.toString()}&baseURL=${encodeURIComponent(baseURL)}`,
                { method: 'GET', credentials: 'include', cache: 'no-cache' }
            );

            if ('detail' in res) throw new Error(res.detail);
            if (!res.data.redirect) throw new Error('No redirect URL provided');

            return res.data;
        }
    })



    if (isError) {
        return (
            <Paper sx={{
                padding: 4,
                textAlign: 'center',
                maxWidth: 500,
                margin: 'auto',
                mt: 8,
            }}>
                <LottieWrapper src='/lottie/login-failed.lottie' />
                <Typography variant="h5" color="error" sx={{ mt: 2, mb: 2 }}>
                    Authentication Error
                </Typography>
                <Typography variant="body1" color="error">
                    {error?.message}
                </Typography>
                <Typography variant="body2" sx={{ mt: 3 }}>
                    <Link to="/user/login" style={{ color: 'blue' }}>
                        Back to Login
                    </Link>
                </Typography>
            </Paper>
        );
    }

    return (
        <Paper sx={{
            padding: 4,
            textAlign: 'center',
            maxWidth: 500,
            margin: 'auto',
            mt: 8,
        }}>
            <LottieWrapper src='/lottie/login-required.lottie' loop={true} />
            <Typography variant="h5" sx={{ mt: 2, mb: 2 }}>
                Authenticating...
            </Typography>
            <CircularProgress />
            <Typography variant="body2" sx={{ mt: 2 }}>
                Please wait while we complete your login
            </Typography>
        </Paper>
    );
};

export default CallbackPage;
