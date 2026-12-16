
import { pessoas } from "@/scripts/db/neon";
import Head from "next/head";
import Image from "next/image";
import Script from "next/script";
import { useRef, useState } from "react";

declare global {
    interface Window {
        YT: any;
        onYouTubeIframeAPIReady?: () => void;
    }
}

export default function Id(data: any) {
    const playerRef = useRef<any>(null);
    const [apiReady, setApiReady] = useState(false);

    const extrairVideoId = (url: string) => {
        if (!url) return "";

        const match = url.match(
            /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|shorts\/|watch\?v=|watch\?.+&v=))([^&?]+)/
        );

        return match ? match[1] : url;
    };

    if (data.notFound) {
        return (
            <>
                <Head>
                    <title>?</title>
                </Head>

                <audio id="errorsong" src="/songs/errorsong.mp3" loop />

                <div style={{ backgroundColor: "black" }}>
                    <div
                        id="buttonTriggerPlay"
                        style={{
                            height: "100vh",
                            width: "100vw",
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                        }}
                    >
                        <button
                            style={{
                                padding: "15px 25px",
                                backgroundColor: "#00002e",
                                border: "2px solid grey",
                                borderRadius: 5,
                                color: "white",
                                cursor: "pointer",
                            }}
                            onClick={() => {
                                const audio = document.getElementById(
                                    "errorsong"
                                ) as HTMLAudioElement;

                                audio?.play();

                                document.getElementById(
                                    "errorPage"
                                )!.style.display = "flex";

                                document.getElementById(
                                    "buttonTriggerPlay"
                                )!.style.display = "none";

                                document.title = "Error404";

                                document.head.ariaDescription =
                                    "PUUUUUUUTZZZZZZ.... PaGiNa NãO EnCoNtRaDa";

                                const novoIcon = document.createElement("link");
                                novoIcon.rel = "icon";
                                novoIcon.href = "/gifs/nyan_cat.gif";

                                document.head.appendChild(novoIcon);
                            }}
                        >
                            Clique Me
                        </button>
                    </div>

                    <div
                        id="errorPage"
                        style={{ display: "none" }}
                    >
                        <div>
                            <Image
                                src="/gifs/nyan_cat.gif"
                                width={150}
                                height={150}
                                alt="ErrorGif"
                                style={{ borderRadius: 99 }}
                            />
                        </div>

                        <div>
                            <h1>Error404 Page Not Found</h1>
                            <p>
                                PUUUUUUUTZZZZZZ.... Deu ERRO AqUi oh Pagina NãO
                                EnCoNtRaDa, isso quer dizer que você entrou em
                                uma pagina que não existe nos arquivos do meu
                                site
                            </p>
                        </div>
                    </div>
                </div>
            </>
        );
    }

    const iniciarVideo = () => {
        const videoId = extrairVideoId(data.url);

        document.getElementById("pessoasPage")!.style.display = "flex";
        document.getElementById("buttonTriggerPlay")!.style.display = "none";

        if (!window.YT?.Player) {
            console.error("YouTube IFrame API ainda não está disponível.");
            return;
        }

        playerRef.current = new window.YT.Player("videoPessoa", {
            width: "560",
            height: "315",
            videoId,
            playerVars: {
                autoplay: 1,
                playsinline: 1,
                enablejsapi: 1,
            },
            events: {
                onReady: (event: any) => {
                    event.target.playVideo();
                },
                onError: (event: any) => {
                    console.error("Erro no player do YouTube:", event.data);
                },
            },
        });
    };

    const handleCliquePlay = () => {
        if (window.YT?.Player) {
            iniciarVideo();
            return;
        }

        window.onYouTubeIframeAPIReady = () => {
            setApiReady(true);
            iniciarVideo();
        };

        // Caso a API já esteja carregando, aguarda o callback.
        if (!document.querySelector(
            'script[src="https://www.youtube.com/iframe_api"]'
        )) {
            const script = document.createElement("script");
            script.src = "https://www.youtube.com/iframe_api";
            document.head.appendChild(script);
        }

        document.getElementById("pessoasPage")!.style.display = "flex";
        document.getElementById("buttonTriggerPlay")!.style.display = "none";
    };

    return (
        <>
            <Head>
                <title>{data.id}</title>
            </Head>

            <div
                style={{
                    backgroundColor: "black",
                    height: "100vh",
                    width: "100vw",
                }}
            >
                <div
                    id="buttonTriggerPlay"
                    style={{
                        height: "100vh",
                        width: "100vw",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                    }}
                >
                    <button
                        style={{
                            padding: "15px 25px",
                            backgroundColor: "#00002e",
                            border: "2px solid grey",
                            borderRadius: 5,
                            color: "white",
                            cursor: "pointer",
                        }}
                        onClick={handleCliquePlay}
                    >
                        Clique Me
                    </button>
                </div>

                <div
                    id="pessoasPage"
                    style={{
                        display: "none",
                        height: "100vh",
                        width: "100vw",
                        justifyContent: "center",
                        alignItems: "center",
                    }}
                >
                    <div id="videoPessoa"></div>
                </div>
            </div>
        </>
    );
}

export async function getServerSideProps(context: any) {
    context.res.setHeader(
        "Cache-Control",
        "no-store, no-cache, must-revalidate, proxy-revalidate"
    );

    const response = await pessoas();

    if (response && response.length > 0) {
        const pessoaEncontrada = response.find(
            (x: any) => x.id === context.query.id
        );

        if (pessoaEncontrada) {
            return {
                props: pessoaEncontrada,
            };
        }
    }

    return { props: { notFound: true } };
}
