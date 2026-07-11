module Main exposing (main)

{-| 第12章: Sub(subscriptions)。

「走っているときだけ」100msごとの時報を購読する。
Modelの状態によって購読の有無が切り替わるのがSubの醍醐味。

-}

import Browser
import Html exposing (Html, button, div, h1, p, text)
import Html.Attributes exposing (class)
import Html.Events exposing (onClick)
import Time



-- MODEL


type alias Model =
    { elapsedMs : Int
    , running : Bool
    }


init : () -> ( Model, Cmd Msg )
init _ =
    ( { elapsedMs = 0, running = False }, Cmd.none )



-- UPDATE


type Msg
    = StartStopPressed
    | ResetPressed
    | Ticked Time.Posix


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        StartStopPressed ->
            ( { model | running = not model.running }, Cmd.none )

        ResetPressed ->
            ( { model | elapsedMs = 0, running = False }, Cmd.none )

        Ticked _ ->
            ( { model | elapsedMs = model.elapsedMs + 100 }, Cmd.none )



-- SUBSCRIPTIONS


subscriptions : Model -> Sub Msg
subscriptions model =
    if model.running then
        Time.every 100 Ticked

    else
        Sub.none



-- VIEW


display : Int -> String
display ms =
    String.fromInt (ms // 1000)
        ++ "."
        ++ String.fromInt (remainderBy 1000 ms // 100)
        ++ " 秒"


view : Model -> Html Msg
view model =
    div [ class "app" ]
        [ h1 [] [ text "ストップウォッチ" ]
        , p [ class "count" ] [ text (display model.elapsedMs) ]
        , div [ class "row" ]
            [ button [ class "btn btn--primary", onClick StartStopPressed ]
                [ text
                    (if model.running then
                        "ストップ"

                     else
                        "スタート"
                    )
                ]
            , button [ class "btn btn--ghost", onClick ResetPressed ]
                [ text "リセット" ]
            ]
        ]



-- MAIN


main : Program () Model Msg
main =
    Browser.element
        { init = init
        , update = update
        , view = view
        , subscriptions = subscriptions
        }
