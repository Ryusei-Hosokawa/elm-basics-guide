module Main exposing (main)

{-| 第9章: The Elm Architecture 入門 — 最小のTEAアプリ。

Model(状態)・Msg(出来事)・update(遷移)・view(描画)の
4点セットだけでできている。

-}

import Browser
import Html exposing (Html, button, div, h1, span, text)
import Html.Attributes exposing (class)
import Html.Events exposing (onClick)



-- MODEL


type alias Model =
    Int


init : Model
init =
    0



-- UPDATE


type Msg
    = Increment
    | Decrement
    | Reset


update : Msg -> Model -> Model
update msg model =
    case msg of
        Increment ->
            model + 1

        Decrement ->
            model - 1

        Reset ->
            0



-- VIEW


view : Model -> Html Msg
view model =
    div [ class "app" ]
        [ h1 [] [ text "カウンター" ]
        , div [ class "row" ]
            [ button [ class "btn", onClick Decrement ] [ text "−" ]
            , span [ class "count" ] [ text (String.fromInt model) ]
            , button [ class "btn btn--primary", onClick Increment ] [ text "+" ]
            ]
        , button [ class "btn btn--ghost", onClick Reset ] [ text "リセット" ]
        ]



-- MAIN


main : Program () Model Msg
main =
    Browser.sandbox { init = init, update = update, view = view }
