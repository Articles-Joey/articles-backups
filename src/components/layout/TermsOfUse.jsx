import { useSiteStore } from "@/components/stores/useSiteStore";
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
} from "@mui/material";

export default function TermsOfUse() {
    const termsOfUseAccepted = useSiteStore(
        (state) => state.termsOfUseAccepted,
    );
    const setTermsOfUseAccepted = useSiteStore(
        (state) => state.setTermsOfUseAccepted,
    );

    return (
        <Dialog
            open={!termsOfUseAccepted}
            onClose={() => {}}
        >
            <DialogTitle>Terms of Use</DialogTitle>
            <DialogContent>
                <Box>
                    This application is provided as open source software for
                    personal and educational use. By using this application, you
                    agree that:
                    <Box
                        component="ul"
                        sx={{ my: 1 }}
                    >
                        <li>
                            The software is provided “as is”, without warranty
                            of any kind.
                        </li>
                        <li>
                            The authors and contributors are not liable for any
                            damages or data loss resulting from the use of this
                            application.
                        </li>
                        <li>
                            You are responsible for complying with all
                            applicable laws and regulations regarding your data
                            and backups.
                        </li>
                        <li>
                            You may use, modify, and distribute this software
                            under the terms of the project’s open source
                            license.
                        </li>
                    </Box>
                    If you do not agree to these terms, please do not use this
                    application.
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={() => setTermsOfUseAccepted(true)}>
                    Accept
                </Button>
            </DialogActions>
        </Dialog>
    );
}
